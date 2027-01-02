"use client";

import React, { useEffect, useState } from "react";
import { MdOutlineCancel } from "react-icons/md";
import FileInput from "../FileInput.client";
import { useAuth } from "../../../context/AuthProvider.client";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

function getHeadersForOrg(orgId) {
  const headers = {};
  if (process.env.NEXT_PUBLIC_API_KEY)
    headers["x-api-key"] = process.env.NEXT_PUBLIC_API_KEY;
  if (orgId) headers["x-org-id"] = orgId;
  return headers;
}

async function fetchAndExtract(
  url,
  orgId,
  extractor = (json) => json.data || [],
) {
  try {
    const res = await fetch(url, {
      credentials: "include",
      headers: getHeadersForOrg(orgId),
    });
    const json = await res.json();
    return extractor(json) || [];
  } catch {
    return [];
  }
}

function normalizeHistoryResponse(json) {
  if (!json) return [];
  if (json.data && Array.isArray(json.data.history)) return json.data.history;
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json)) return json;
  return [];
}

function findPreviousSupervisor(entries = []) {
  if (!entries.length) return null;

  entries.sort((a, b) => {
    const da = a.start_date ? new Date(a.start_date) : new Date(0);
    const db = b.start_date ? new Date(b.start_date) : new Date(0);
    return da - db;
  });

  let currentIndex = entries.findIndex((e) => e.end_date === null);
  if (currentIndex === -1) currentIndex = entries.length - 1;

  const currentSupId = entries[currentIndex]?.supervisor_id;

  let prev = null;
  for (let i = currentIndex - 1; i >= 0; i--) {
    const e = entries[i];
    if (!e) continue;
    if (!currentSupId || e.supervisor_id !== currentSupId) {
      prev = e;
      break;
    }
  }

  if (!prev) return null;

  return {
    ...prev,
    start_date: prev.start_date ? prev.start_date.split("T")[0] : "",
    end_date: prev.end_date ? prev.end_date.split("T")[0] : null,
  };
}

export default function StepProfessional({ data, onChange, departments = [] }) {
  const [roleOptions, setRoleOptions] = useState([]);
  const [positionsList, setPositionsList] = useState([]);
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [subOrgOptions, setSubOrgOptions] = useState([]);
  const [prevSupervisor, setPrevSupervisor] = useState(null);
  const [historyFetched, setHistoryFetched] = useState(false);
  const [workLocationOptions, setWorkLocationOptions] = useState([]);
  const [supportAccountOptions, setSupportAccountOptions] = useState([]);
  const [supportAccountsError, setSupportAccountsError] = useState("");

  const { user } = useAuth();
  const canAssignSupportAccount = ["admin", "hr", "human resources"].includes(
    String(user?.role || "")
      .trim()
      .toLowerCase(),
  );
  const orgId =
    user?.orgId ??
    user?.org_id ??
    user?.organizationId ??
    user?.organization_id ??
    null;

  useEffect(() => {
    if (!orgId) {
      setSubOrgOptions([]);
      return;
    }

    const url = `${BASE_URL}/sub-orgs`;
    (async () => {
      const items = await fetchAndExtract(url, orgId, (j) => j.data || []);
      setSubOrgOptions(items);

      if (
        items.length === 1 &&
        !data.sub_org_id &&
        !data.sub_org &&
        !data.subOrgId
      ) {
        onChange("sub_org_id", String(items[0].id));
        onChange("sub_org_name", items[0].name);
      }
    })();
  }, [orgId]);

  useEffect(() => {
    if (!data.employee_id) {
      setPrevSupervisor(null);
      setHistoryFetched(false);
      return;
    }

    setHistoryFetched(false);
    const url = `${BASE_URL}/supervisor/history/${data.employee_id}`;

    fetch(url, { credentials: "include", headers: getHeadersForOrg(orgId) })
      .then((r) => r.json())
      .then((json) => {
        const entries = normalizeHistoryResponse(json);
        const prev = findPreviousSupervisor(entries);
        setPrevSupervisor(prev);
        setHistoryFetched(true);
      })
      .catch((err) => {
        console.error("Failed to fetch supervisor history:", err);
        setPrevSupervisor(null);
        setHistoryFetched(true);
      });
  }, [data.employee_id, orgId]);

  useEffect(() => {
    const url = `${BASE_URL}/user_roles`;
    (async () => {
      const items = await fetchAndExtract(url, orgId, (j) => j.data || []);
      setRoleOptions(items);
    })();
  }, [orgId]);

  useEffect(() => {
    if (!orgId || !canAssignSupportAccount) {
      setSupportAccountOptions([]);
      setSupportAccountsError("");
      return;
    }

    let active = true;
    setSupportAccountsError("");
    fetch(`${BASE_URL}/support-accounts`, {
      credentials: "include",
      headers: getHeadersForOrg(orgId),
    })
      .then(async (response) => {
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(
            result?.message || "Failed to fetch Support accounts.",
          );
        }
        return result?.data || [];
      })
      .then((accounts) => {
        if (active) setSupportAccountOptions(accounts);
      })
      .catch((error) => {
        console.error("Failed to fetch Support accounts:", error);
        if (active) setSupportAccountsError(error.message);
      });

    return () => {
      active = false;
    };
  }, [orgId, canAssignSupportAccount]);

  useEffect(() => {
    if (!data.role) {
      setPositionsList([]);
      return;
    }
    const deptParam = data.department_id || "";
    const url = `${BASE_URL}/positions?role=${encodeURIComponent(
      data.role,
    )}&department_id=${deptParam}`;

    (async () => {
      const items = await fetchAndExtract(url, orgId, (j) => j.data || []);
      setPositionsList(items);
    })();
  }, [data.role, data.department_id, orgId]);

  useEffect(() => {
    if (!data.position) {
      setSupervisorsList([]);
      return;
    }
    const deptParam = data.department_id || "";
    const url = `${BASE_URL}/positions/supervisors?position=${encodeURIComponent(
      data.position,
    )}&department_id=${deptParam}`;

    (async () => {
      const items = await fetchAndExtract(url, orgId, (j) => j.data || []);
      setSupervisorsList(items);
    })();
  }, [data.position, data.department_id, orgId]);

  useEffect(() => {
    if (!orgId) {
      setWorkLocationOptions([]);
      return;
    }

    const url = `${BASE_URL}/work-locations`;

    (async () => {
      const items = await fetchAndExtract(url, orgId, (j) => j.data || []);

      setWorkLocationOptions(items);
    })();
  }, [orgId]);

  const selectedWorkLocation = workLocationOptions.find(
    (item) => String(item.id) === String(data.work_location_id || ""),
  );

  const workLocationRequiresWhere =
    Number(selectedWorkLocation?.requires_where) === 1;

  const expList = Array.isArray(data.experience) ? data.experience : [];
  const isAdmin = (data.role || "").toLowerCase() === "admin";
  const isSupAdmin = (data.role || "").toLowerCase() === "super admin";
  const isTopRole = data.role === "CEO" || data.role === "Senior Manager";
  const isCEO = (data.role || "").toLowerCase() === "ceo";

  const updateExperience = (idx, field, value) => {
    const newList = [...expList];
    newList[idx] = { ...newList[idx], [field]: value };
    onChange("experience", newList);
  };

  const addExperience = () => {
    onChange("experience", [
      ...expList,
      { company: "", role: "", start_date: "", end_date: "", doc: null },
    ]);
  };

  const removeExperience = (idx) => {
    const newList = expList.filter((_, i) => i !== idx);
    onChange("experience", newList);
  };

  const totalMonths = expList.reduce((sum, exp) => {
    if (exp.start_date && exp.end_date) {
      const start = new Date(exp.start_date);
      const end = new Date(exp.end_date);
      if (end > start) {
        const months =
          (end.getFullYear() - start.getFullYear()) * 12 +
          (end.getMonth() - start.getMonth());
        return sum + months;
      }
    }
    return sum;
  }, 0);

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  useEffect(() => {
    const experienceText =
      years > 0 || months > 0
        ? `${years > 0 ? `${years} yr${years > 1 ? "s" : ""}` : ""}${
            years > 0 && months > 0 ? " " : ""
          }${months > 0 ? `${months} mo${months > 1 ? "s" : ""}` : ""}`
        : "0";

    onChange("total_experience_months", totalMonths);
    onChange("total_experience_text", experienceText);
  }, [totalMonths, years, months, onChange]);

  const selectedSubOrgId = String(
    data.sub_org_id ?? data.sub_org ?? data.subOrgId ?? "",
  );

  return (
    <div className="step-professional">
      <div className="sub-org-section">
        <span className="sub-org-label">Sub Org</span>
        <span className="required">*</span>
        <div className="sub-org-radio-group">
          {subOrgOptions.length ? (
            subOrgOptions.map((item) => {
              const value = String(item.id);
              const checked = selectedSubOrgId === value;

              return (
                <label key={item.id} className="sub-org-radio-item">
                  <input
                    type="radio"
                    name="sub_org_id"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      onChange("sub_org_id", value);
                      onChange("sub_org_name", item.name);
                    }}
                  />
                  <span>{item.name}</span>
                </label>
              );
            })
          ) : (
            <small>No sub orgs available.</small>
          )}
        </div>
      </div>
      <div className="step-personal">
        <label>
          Employee Type<span className="required">*</span>
          <select
            name="employee_type"
            value={data.employee_type || ""}
            onChange={(e) => onChange("employee_type", e.target.value)}
            required
            disabled={isAdmin || isSupAdmin || isTopRole}
          >
            <option value="">Select</option>
            <option value="Permanent">Permanent</option>
            <option value="Consultant">Consultant</option>
          </select>
        </label>

        <label>
          Working Location<span className="required">*</span>
          <select
            name="work_location_id"
            value={data.work_location_id || ""}
            onChange={(e) => {
              const value = e.target.value;

              const selected = workLocationOptions.find(
                (item) => String(item.id) === String(value),
              );

              onChange("work_location_id", value);

              if (Number(selected?.requires_where) !== 1) {
                onChange("work_location_detail", "");
              }
            }}
            required
          >
            <option value="">Select</option>

            {workLocationOptions.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </label>

        {workLocationRequiresWhere && (
          <label>
            Where?<span className="required">*</span>
            <input
              type="text"
              name="work_location_detail"
              value={data.work_location_detail || ""}
              onChange={(e) => onChange("work_location_detail", e.target.value)}
              placeholder="Enter location details"
              required
            />
          </label>
        )}

        <label>
          Joining Date<span className="required">*</span>
          <input
            type="date"
            value={data.joining_date || ""}
            onChange={(e) => onChange("joining_date", e.target.value)}
          />
        </label>

        <label>
          Role<span className="required">*</span>
          <select
            name="role"
            value={data.role || ""}
            onChange={(e) => onChange("role", e.target.value)}
            required
          >
            <option value="">Select</option>
            {roleOptions.map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        {canAssignSupportAccount && (
          <label>
            Support Account
            <select
              name="support_account_id"
              value={data.support_account_id || ""}
              onChange={(e) =>
                onChange("support_account_id", e.target.value)
              }
            >
              <option value="">No support account</option>
              {supportAccountOptions
                .filter((account) => account.employee_id !== data.employee_id)
                .map((account) => (
                  <option
                    key={account.employee_id}
                    value={account.employee_id}
                  >
                    {account.name} ({account.employee_id})
                  </option>
                ))}
            </select>
            {supportAccountsError && (
              <small role="alert">{supportAccountsError}</small>
            )}
          </label>
        )}

        <label>
          Department<span className="required">*</span>
          <select
            name="department_id"
            value={data.department_id || ""}
            onChange={(e) => onChange("department_id", e.target.value)}
            required
            disabled={isAdmin || isSupAdmin || isTopRole}
          >
            <option value="">Select</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Position<span className="required">*</span>
          <select
            name="position"
            value={data.position || ""}
            onChange={(e) => onChange("position", e.target.value)}
            required
            disabled={isAdmin || isSupAdmin}
          >
            <option value="">Select</option>
            {positionsList.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        {historyFetched ? (
          prevSupervisor ? (
            <div className="previous-supervisor">
              <label>
                Previously Reporting To :
                <br />
                &nbsp;
                <strong>{prevSupervisor.supervisor_name}</strong>
                <br />
                &nbsp;({prevSupervisor.start_date} ↔{" "}
                {prevSupervisor.end_date || "Present"})
              </label>
            </div>
          ) : (
            <div className="previous-supervisor">
              <small>No previously reporting to on record.</small>
            </div>
          )
        ) : (
          <div className="previous-supervisor">
            <small>Loading previously reporting to…</small>
          </div>
        )}

        <label>
          Reporting To<span className="required">*</span>
          <select
            name="supervisor_id"
            value={data.supervisor_id || ""}
            onChange={(e) => onChange("supervisor_id", e.target.value)}
            required
            disabled={isAdmin || isSupAdmin || isCEO}
          >
            <option value="">Select</option>
            {supervisorsList.map((s) => (
              <option key={s.employee_id} value={s.employee_id}>
                {s.name}-{s.position}({s.department})
              </option>
            ))}
          </select>
        </label>

        <label>
          Salary (CTC)<span className="required">*</span>
          <input
            type="number"
            name="salary"
            value={data.salary || ""}
            onChange={(e) => onChange("salary", e.target.value)}
            required
          />
        </label>
      </div>

      <div className="edu-add-row">
        <button type="button" className="pj-next-btn" onClick={addExperience}>
          + Add Experience
        </button>
        <div className="total-experience">
          <strong>
            Total Experience:{" "}
            {years > 0 && `${years} yr${years > 1 ? "s" : ""} `}{" "}
            {months > 0 && `${months} mo${months > 1 ? "s" : ""}`}
            {years === 0 && months === 0 && "0"}
          </strong>
        </div>
      </div>

      <div className="exp-box">
        {expList.map((exp, idx) => (
          <div className="st-pro" key={idx}>
            <label>
              Company Name
              <input
                type="text"
                value={exp.company}
                onChange={(e) =>
                  updateExperience(idx, "company", e.target.value)
                }
              />
            </label>

            <label>
              Role / Designation
              <input
                type="text"
                value={exp.role}
                onChange={(e) => updateExperience(idx, "role", e.target.value)}
              />
            </label>

            <label>
              Start Date
              <input
                type="date"
                value={exp.start_date || ""}
                onChange={(e) =>
                  updateExperience(idx, "start_date", e.target.value)
                }
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                value={exp.end_date || ""}
                onChange={(e) =>
                  updateExperience(idx, "end_date", e.target.value)
                }
              />
            </label>

            <FileInput
              name={`experience[${idx}][doc]`}
              label="Experience Letter"
              accept=".pdf,image/*"
              multiple
              existingUrl={exp.doc_url}
              onChange={(name, file) => updateExperience(idx, "doc", file)}
            />

            <MdOutlineCancel
              className="remove-qual-btn"
              onClick={() => removeExperience(idx)}
            />
          </div>
        ))}
      </div>

      <div className="st-pro">
        <FileInput
          name="resume"
          label="Resume Upload"
          accept=".pdf"
          required
          existingUrl={data.resume_url}
          onChange={onChange}
        />

        <FileInput
          name="other_docs"
          label="Other Documents"
          accept=".pdf,image/*"
          multiple
          existingUrl={data.other_docs_urls}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
