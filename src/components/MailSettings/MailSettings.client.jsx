"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./MailSettings.css";
const {
  loadMailSettingsEndpoints,
  mergeMailSettingsLoad,
} = require("./mailSettingsLoader");
const { isProvisionable, filterMailEmployees, selectionForRows } = require("./mailSettingsSelection");

const API = process.env.NEXT_PUBLIC_BACKEND_URL;

async function request(path, options = {}) {
  if (!API) throw new Error("Backend URL is not configured.");
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${API}/api/admin/mail/${path}`, {
    credentials: "include",
    ...options,
    headers,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.status === "error") {
    throw new Error(body?.message || "Mail settings request failed.");
  }
  return body?.data;
}

export default function MailSettings() {
  const [domains, setDomains] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [config, setConfig] = useState({
    mailDomain: "",
    emailFormat: "first.last",
    defaultQuotaMiB: 1024,
    mailboxActive: true,
    autoProvisionEnabled: false,
    lastConnectionTestAt: null,
    lastConnectionTestStatus: null,
  });
  const [connection, setConnection] = useState(null);
  const [selected, setSelected] = useState({});
  const [editing, setEditing] = useState({});
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [previewGenerated, setPreviewGenerated] = useState(false);
  const [historyView, setHistoryView] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [loadErrors, setLoadErrors] = useState({});
  const loadedDataRef = useRef({ domains, config, employees });

  useEffect(() => {
    loadedDataRef.current = { domains, config, employees };
  }, [domains, config, employees]);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const outcomes = await loadMailSettingsEndpoints(request);
      const next = mergeMailSettingsLoad(
        loadedDataRef.current,
        outcomes,
      );
      loadedDataRef.current = {
        domains: next.domains,
        config: next.config,
        employees: next.employees,
      };
      setDomains(next.domains);
      setConfig(next.config);
      setEmployees(next.employees);
      setLoadErrors(next.errors);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const testConnection = async () => {
    setBusy(true);
    try {
      const result = await request("connection");
      setConnection(result);
      setMessage(
        result.connected ? "Mailcow connection succeeded." : result.error,
      );
      await load();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      await request("settings", {
        method: "PUT",
        body: JSON.stringify(config),
      });
      setPreviewGenerated(false);
      setEditingEmployee(null);
      setMessage("Mail settings saved.");
      await load();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const preview = async () => {
    setBusy(true);
    try {
      const rows = await request("preview", { method: "POST", body: "{}" });
      setEmployees(rows || []);
      setSelected({});
      setEditing(
        Object.fromEntries(
          (rows || []).map((row) => [row.employeeId, row.proposedEmail]),
        ),
      );
      setPreviewGenerated(true);
      setMessage("Preview generated. Review addresses before provisioning.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const visibleEmployees = useMemo(() => filterMailEmployees(employees, search, statusFilter), [employees, search, statusFilter]);
  const selectedCount = Object.values(selected).filter(Boolean).length;
  const counts = useMemo(
    () =>
      employees.reduce((acc, row) => {
        acc[row.status] = (acc[row.status] || 0) + 1;
        return acc;
      }, {}),
    [employees],
  );

  const createSelected = async () => {
    const items = employees
      .filter((row) => selected[row.employeeId] && isProvisionable(row))
      .map((row) => ({
        employeeId: row.employeeId,
        email: editing[row.employeeId] || row.proposedEmail,
      }));
    if (!items.length) return;
    const addresses = items.map((item) => item.email.trim().toLowerCase());
    if (new Set(addresses).size !== addresses.length) {
      setMessage("The selected employees contain duplicate proposed addresses. Edit the conflicting address before provisioning.");
      return;
    }
    if (
      !window.confirm(
        `Create or reconcile ${items.length} selected mailbox(es)? This calls Mailcow and updates employee email identity. Mailbox verification flags are preserved.`,
      )
    )
      return;
    setBusy(true);
    try {
      setResults(
        (await request("provision", {
          method: "POST",
          body: JSON.stringify({ items }),
        })) || [],
      );
      setSelected({});
      setMessage("Provisioning finished. Review each employee result.");
      await load();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const saveProposal = async (row) => {
    setBusy(true);
    try {
      const result = await request(`employees/${encodeURIComponent(row.employeeId)}/proposed-email`, {
        method: "PUT", body: JSON.stringify({ email: editing[row.employeeId] || row.proposedEmail }),
      });
      setMessage(`Proposed address saved for ${row.name}. No mailbox was created or changed.`);
      setEditingEmployee(null);
      await load();
      setEditing((state) => ({ ...state, [row.employeeId]: result.proposedEmail }));
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  const openHistory = async (row) => {
    setBusy(true);
    try {
      const detail = await request(`employees/${encodeURIComponent(row.employeeId)}/history`);
      setHistoryView({ employee: row, detail });
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  const cancelPending = async (row) => {
    if (!window.confirm(`Cancel pending provisioning for ${row.name}? No Mailcow mailbox will be deleted.`)) return;
    setBusy(true);
    try {
      await request(`employees/${encodeURIComponent(row.employeeId)}/cancel`, { method: "POST", body: "{}" });
      setSelected((state) => { const next = { ...state }; delete next[row.employeeId]; return next; });
      setMessage("Pending provisioning was cancelled. History was retained.");
      await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  const unlinkMailbox = async (row) => {
    if (!window.confirm(`Disable PulseWork Mail access for ${row.name} (${row.mailboxEmail})? The Mailcow mailbox and its contents will remain. Existing Mailcow sessions may remain active until they expire.`)) return;
    setBusy(true);
    try {
      await request(`employees/${encodeURIComponent(row.employeeId)}/unlink`, { method: "POST", body: "{}" });
      setMessage("PulseWork Mail access was disabled. The Mailcow mailbox and identity mapping were retained.");
      await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  const changeVerification = async (row, verified) => {
    const action = verified ? "verify" : "revoke verification for";
    const reason = window.prompt(`Reason to ${action} ${row.mailboxEmail || row.officialEmail}:`);
    if (!reason || reason.trim().length < 8) {
      setMessage("Enter a reason of at least 8 characters. No verification status was changed.");
      return;
    }
    if (!window.confirm(`Confirm ${verified ? "verification" : "revocation"} for ${row.name}'s official mailbox ${row.mailboxEmail}?`)) return;
    setBusy(true);
    try {
      await request(`employees/${encodeURIComponent(row.employeeId)}/verification`, {
        method: "PUT", body: JSON.stringify({ verified, reason: reason.trim() }),
      });
      setMessage(`Mailbox verification was ${verified ? "enabled" : "revoked"} for ${row.name}.`);
      await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  const linkMailbox = async (row) => {
    setBusy(true);
    try {
      await request(`employees/${encodeURIComponent(row.employeeId)}/link`, { method: "POST", body: "{}" });
      setMessage("PulseWork Mail access was restored using the existing Mailcow mailbox and OIDC identity.");
      await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="mail-settings">
      <header>
        <h1>Mail Settings</h1>
        <p>
          Configure this organization’s Mailcow domain and employee mailbox
          provisioning.
        </p>
      </header>
      {message && (
        <div className="mail-notice" role="status">
          {message}
        </div>
      )}
      {Object.keys(loadErrors).length > 0 && (
        <div className="mail-load-errors" role="alert">
          {Object.entries(loadErrors).map(([endpoint, error]) => (
            <p key={endpoint}><strong>{endpoint} endpoint:</strong> {error}</p>
          ))}
        </div>
      )}

      <section className="mail-card">
        <div className="mail-card-title">
          <h2>Mail server connection</h2>
          <button disabled={busy} onClick={testConnection}>
            Test Connection
          </button>
        </div>
        <p>
          Status:{" "}
          {connection
            ? connection.connected
              ? "Connected"
              : "Unavailable"
            : config.lastConnectionTestStatus || "Not tested"}
        </p>
        {config.lastConnectionTestAt && (
          <p>
            Last successful connection test:{" "}
            {new Date(config.lastConnectionTestAt).toLocaleString()}
          </p>
        )}
        <p className="mail-muted">
          API credentials are held by the backend and are never shown here.
        </p>
      </section>

      <section className="mail-card">
        <h2>Organization mail configuration</h2>
        <div className="mail-form-grid">
          <label>
            Mail domain
            <select
              value={config.mailDomain}
              onChange={(event) =>
                setConfig({ ...config, mailDomain: event.target.value })
              }
            >
              <option value="">Select a Mailcow domain</option>
              {domains
                .map((domain) => (
                  <option key={domain.name} value={domain.name}>
                    {domain.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Email format
            <select
              value={config.emailFormat}
              onChange={(event) =>
                setConfig({ ...config, emailFormat: event.target.value })
              }
            >
              <option value="first.last">{`{first}.{last}`}</option>
              <option value="firstlast">{`{first}{last}`}</option>
              <option value="employeeId">{`{employeeId}`}</option>
            </select>
          </label>
          <label>
            Default quota (MiB)
            <input
              type="number"
              min="1"
              value={config.defaultQuotaMiB}
              onChange={(event) =>
                setConfig({
                  ...config,
                  defaultQuotaMiB: Number(event.target.value),
                })
              }
            />
          </label>
          <label className="mail-check">
            <input
              type="checkbox"
              checked={config.mailboxActive}
              onChange={(event) =>
                setConfig({ ...config, mailboxActive: event.target.checked })
              }
            />
            New mailboxes active
          </label>
          <label className="mail-check">
            <input
              type="checkbox"
              checked={config.autoProvisionEnabled}
              onChange={(event) =>
                setConfig({
                  ...config,
                  autoProvisionEnabled: event.target.checked,
                })
              }
            />
            Auto-provision newly added employees
          </label>
        </div>
        <button disabled={busy} onClick={save}>
          Save Settings
        </button>
      </section>

      <section className="mail-card">
        <div className="mail-card-title">
          <h2>Employee Mailboxes</h2>
          <button disabled={busy} onClick={preview}>
            Generate Preview
          </button>
        </div>
        <p className="mail-muted">Preview does not create mailboxes. Existing mappings cannot be selected for provisioning.</p>
        <p className="mail-muted">
          {Object.entries(counts)
            .map(([status, count]) => `${status}: ${count}`)
            .join(" · ")}
        </p>
        <label className="mail-search">
          Search employees
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, employee ID, department or email"
          />
        </label>
        <div className="mail-controls" aria-label="Employee filters and bulk selection">
          <label>Status filter
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All employees</option><option value="ready">Ready to provision</option>
              <option value="mapped">Already mapped</option><option value="failed">Failed</option>
              <option value="conflicts">Conflicts and invalid</option><option value="reconciliation">Reconciliation required</option>
            </select>
          </label>
          <span>{selectedCount} selected{selectedCount > visibleEmployees.filter(isProvisionable).length ? " (some outside current filter)" : ""}</span>
          <button disabled={busy} onClick={() => setSelected((state) => selectionForRows(visibleEmployees, state, true))}>Select All Visible</button>
          <button disabled={busy} onClick={() => setSelected((state) => selectionForRows(visibleEmployees, state, false))}>Deselect Visible</button>
          <button disabled={busy || !selectedCount} onClick={() => setSelected({})}>Clear Selection</button>
          <button disabled={busy} onClick={() => setSelected((state) => selectionForRows(visibleEmployees.filter((row) => row.status === "Ready to provision"), state, true))}>Select Ready Visible</button>
        </div>
        <div className="mail-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Select</th>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Personal email</th>
                <th>Official company email / login</th>
                <th>Mailbox email</th>
                <th>Provisioning</th>
                <th>Mailcow mailbox</th>
                <th>Verification</th>
                <th>PulseWork access</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleEmployees.map((row) => (
                <tr key={row.employeeId}>
                  <td>
                    {isProvisionable(row) ? (
                      <input
                        aria-label={`Select ${row.name}`}
                        type="checkbox"
                        checked={!!selected[row.employeeId]}
                        onChange={() =>
                          setSelected((state) => ({
                            ...state,
                            [row.employeeId]: !state[row.employeeId],
                          }))
                        }
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{row.name}</td>
                  <td>{row.employeeId}</td>
                  <td>{row.department || "—"}</td>
                  <td>{row.personalEmail || "—"}</td>
                  <td>
                    {(previewGenerated || editingEmployee === row.employeeId) &&
                    !row.mailboxEmail ? (
                      <input
                        aria-label={`Proposed email for ${row.name}`}
                        value={
                          editing[row.employeeId] ?? row.proposedEmail ?? ""
                        }
                        readOnly={editingEmployee !== row.employeeId}
                        onChange={(event) =>
                          setEditing({
                            ...editing,
                            [row.employeeId]: event.target.value,
                          })
                        }
                      />
                    ) : (
                      row.officialEmail || row.proposedEmail || "Not assigned"
                    )}
                  </td>
                  <td>{row.mailboxEmail || "Not provisioned"}</td>
                  <td>
                    {row.status}
                    {row.details ? ` · ${row.details}` : ""}
                  </td>
                  <td>{row.mailboxExists ? (row.mailcowActive ? "Exists · active" : "Exists · inactive") : "Missing"}{row.mailboxExists && row.mailcowAuthsource !== "generic-oidc" ? ` · ${row.mailcowAuthsource || "unknown auth"}` : ""}</td>
                  <td>{row.mailboxVerified ? "Verified" : "Not verified"}</td>
                  <td>{row.mailEnabled ? (row.mailboxVerified ? "Linked · eligible" : "Linked · blocked until verified") : row.provisioningStatus === "unlinked" ? "Unlinked" : "Not linked"}</td>
                  <td className="mail-actions">
                    {!row.mailboxEmail && ["Not provisioned", "Ready to provision", "Failed", "Conflict", "Invalid employee", "Cancelled"].includes(row.status) && (
                      editingEmployee === row.employeeId ? <>
                        <button disabled={busy} onClick={() => saveProposal(row)}>Save address</button>
                        <button disabled={busy} onClick={() => { setEditing((state) => ({ ...state, [row.employeeId]: row.proposedEmail || "" })); setEditingEmployee(null); }}>Cancel edit</button>
                      </> : <button disabled={busy} onClick={() => { setEditingEmployee(row.employeeId); setEditing((state) => ({ ...state, [row.employeeId]: state[row.employeeId] ?? row.proposedEmail ?? "" })); }}>Edit proposal</button>
                    )}
                    {(row.provisioningStatus === "queued" || row.provisioningStatus === "failed") && !row.mailcowCreated && <button disabled={busy} onClick={() => cancelPending(row)}>Cancel pending</button>}
                    {row.mailboxVerified ? <button disabled={busy} onClick={() => changeVerification(row, false)}>Revoke verification</button> : row.mailcowCreated && row.mailboxExists && row.mailcowActive && row.mailcowAuthsource === "generic-oidc" && row.mailboxEmail?.toLowerCase() === row.officialEmail?.toLowerCase() ? <button disabled={busy} onClick={() => changeVerification(row, true)}>Verify official mailbox</button> : null}
                    {row.mailEnabled && <button disabled={busy} onClick={() => unlinkMailbox(row)}>Unlink PulseWork access</button>}
                    {row.provisioningStatus === "unlinked" && <button disabled={busy || !row.mailboxVerified || !row.mailboxExists || !row.mailcowActive || row.mailcowAuthsource !== "generic-oidc" || row.mailboxEmail?.toLowerCase() !== row.officialEmail?.toLowerCase()} title="Reuses the existing active Generic-OIDC mailbox and stable OIDC subject." onClick={() => linkMailbox(row)}>Link PulseWork access</button>}
                    <button disabled={busy} onClick={() => openHistory(row)}>Details / history</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          disabled={busy || !selectedCount || employees.filter((row) => selected[row.employeeId] && isProvisionable(row)).length > 50}
          onClick={createSelected}
        >
          Provision / Retry Selected (max 50)
        </button>
      </section>

      {results.length > 0 && (
        <section className="mail-card">
          <h2>Provisioning results</h2>
          <div className="mail-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Email</th>
                  <th>Result</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row, index) => (
                  <tr key={`${row.employeeId}-${index}`}>
                    <td>{row.employeeId}</td>
                    <td>{row.email}</td>
                    <td>{row.status}</td>
                    <td>{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {historyView && <div className="mail-modal-backdrop" role="presentation" onClick={() => setHistoryView(null)}>
        <section className="mail-history-modal" role="dialog" aria-modal="true" aria-labelledby="mail-history-title" onClick={(event) => event.stopPropagation()}>
          <h2 id="mail-history-title">Mailbox details — {historyView.employee.name}</h2>
          <dl><dt>Current HRMS email</dt><dd>{historyView.employee.hrmsEmail || "—"}</dd>
            <dt>Mailbox</dt><dd>{historyView.employee.mailboxEmail || "Not mapped"}</dd>
            <dt>Requested address</dt><dd>{historyView.detail.job?.requested_email || historyView.employee.proposedEmail || "—"}</dd>
            <dt>Status / attempts</dt><dd>{historyView.detail.job?.status || historyView.employee.status} / {historyView.detail.job?.attempt_count || 0}</dd>
            <dt>Mailcow created</dt><dd>{Number(historyView.detail.job?.mailcow_created) === 1 ? "Yes" : "No"}</dd>
            <dt>Last error</dt><dd>{historyView.detail.job?.error_message || "None"}</dd>
          </dl>
          <h3>Provisioning events</h3>
          {(historyView.detail.events || []).length ? <ul>{historyView.detail.events.map((event) => <li key={event.id}>{event.created_at} — {event.operation} — {event.status}{event.safe_message ? `: ${event.safe_message}` : ""}</li>)}</ul> : <p>No provisioning events recorded.</p>}
          <button onClick={() => setHistoryView(null)}>Close</button>
        </section>
      </div>}
    </main>
  );
}
