"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  REPORT_COMPONENT_OPTIONS as REPORT_TYPES,
  SUB_OPTIONS,
} from "../Report/ReportConstants";
import { getApiBase } from "../Report/ReportUtils";
import { useAuth } from "../../context/AuthProvider.client";
import * as MdIcons from "react-icons/md";
import "./EmailManagement.css";

const CATEGORY_TEMPLATES = {
  leaves: [
    {
      id: "leave_summary",
      label: "Leave Summary",
      description: "Leave requests, dates, type and approval status.",
      fieldKeys: [
        "leave_id",
        "employee_id",
        "employee_name",
        "leave_type",
        "start_date",
        "end_date",
        "status",
      ],
    },
    {
      id: "leave_balance",
      label: "Leave Balance",
      description: "Compensated, deducted and loss-of-pay leave details.",
      fieldKeys: [
        "employee_id",
        "employee_name",
        "leave_type",
        "compensated_days",
        "deducted_days",
        "loss_of_pay_days",
        "preserved_leave_days",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description: "Choose any available leave fields and design your email.",
      isCustom: true,
    },
  ],
  reimbursements: [
    {
      id: "reimbursement_summary",
      label: "Reimbursement Summary",
      description: "Claims, amounts, travel details and approval status.",
      fieldKeys: [
        "id",
        "employee_id",
        "employee_name",
        "claim_type",
        "approval_status",
        "payment_status",
        "total_amount",
      ],
    },
    {
      id: "reimbursement_approvals",
      label: "Approval & Payment Status",
      description: "Approver, comments, approval and payment dates.",
      fieldKeys: [
        "id",
        "employee_name",
        "approval_status",
        "payment_status",
        "approver_name",
        "approver_comments",
        "approved_date",
        "paid_date",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description:
        "Choose any available reimbursement fields and design your email.",
      isCustom: true,
    },
  ],
  employees: [
    {
      id: "employee_directory",
      label: "Employee Directory",
      description: "Identity, contact, role and department details.",
      fieldKeys: [
        "employee_id",
        "employee_name",
        "email",
        "phone_number",
        "employee_type",
        "role",
        "department_name",
        "position",
        "status",
      ],
    },
    {
      id: "department",
      label: "Department Report",
      description: "Employees grouped by department and position.",
      fieldKeys: [
        "employee_id",
        "employee_name",
        "department_id",
        "department_name",
        "position",
        "supervisor_id",
        "status",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description:
        "Choose any available employee fields and design your email.",
      isCustom: true,
    },
  ],
  vendors: [
    {
      id: "vendor_directory",
      label: "Vendor Directory",
      description: "Company, contacts, tax and banking details.",
      fieldKeys: [
        "vendor_id",
        "company_name",
        "city",
        "state",
        "gst_number",
        "pan_number",
        "contact1_mobile",
        "contact1_email",
      ],
    },
    {
      id: "vendor_products",
      label: "Products & Experience",
      description: "Product categories and vendor experience details.",
      fieldKeys: [
        "vendor_id",
        "company_name",
        "company_type",
        "product_category",
        "years_of_experience",
        "created_at",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description: "Choose any available vendor fields and design your email.",
      isCustom: true,
    },
  ],
  assets: [
    {
      id: "asset_utilization",
      label: "Asset Utilization",
      description: "Assignment, category, valuation and current status.",
      fieldKeys: [
        "asset_id",
        "asset_code",
        "asset_name",
        "category",
        "sub_category",
        "assigned_to",
        "status",
      ],
    },
    {
      id: "asset_inventory",
      label: "Asset Inventory",
      description: "Asset configuration, valuation and inventory count.",
      fieldKeys: [
        "asset_id",
        "asset_code",
        "asset_name",
        "configuration",
        "category",
        "valuation_date",
        "count",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description: "Choose any available asset fields and design your email.",
      isCustom: true,
    },
  ],
  recruitment: [
    {
      id: "candidate_pipeline",
      label: "Candidate Pipeline",
      description: "Candidates, positions, skills and recruitment status.",
      fieldKeys: [
        "id",
        "name",
        "email",
        "phone",
        "applied_position",
        "department",
        "status",
      ],
    },
    {
      id: "offer_onboarding",
      label: "Offer & Onboarding",
      description: "Offer details, joining dates and candidate status.",
      fieldKeys: [
        "id",
        "name",
        "applied_position",
        "offer_ctc",
        "offer_letter_url",
        "joining_date",
        "status",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description:
        "Choose any available recruitment fields and design your email.",
      isCustom: true,
    },
  ],
  attendance: [
    {
      id: "attendance_summary",
      label: "Attendance Summary",
      description: "Punch times, devices, location and total login hours.",
      fieldKeys: [
        "punch_id",
        "employee_id",
        "employee_name",
        "punch_status",
        "punchin_time",
        "punchout_time",
        "total_login_hours",
      ],
    },
    {
      id: "late_login",
      label: "Late Login Report",
      description: "Employees who logged in after the allowed time.",
      fieldKeys: [
        "employee_id",
        "employee_name",
        "punchin_time",
        "punchin_device",
        "punchin_location",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description:
        "Choose any available attendance fields and design your email.",
      isCustom: true,
    },
  ],
  attendance_regularisation: [
    {
      id: "regularisation_status",
      label: "Regularisation Status",
      description: "Requests, dates, comments and approval status.",
      fieldKeys: [
        "id",
        "employee_id",
        "employee_name",
        "regularisation_type",
        "selected_dates",
        "status",
        "approver_name",
      ],
    },
    {
      id: "regularisation_approvals",
      label: "Approval Details",
      description: "Approver information and approval comments.",
      fieldKeys: [
        "id",
        "employee_name",
        "status",
        "approver_name",
        "approver_employee_id",
        "approver_comments",
        "updated_at",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description:
        "Choose any available regularisation fields and design your email.",
      isCustom: true,
    },
  ],
  tasks_employee: [
    {
      id: "task_progress",
      label: "Task Progress",
      description: "Weekly tasks, projects, status and ratings.",
      fieldKeys: [
        "task_date",
        "project_name",
        "task_name",
        "employee_name",
        "emp_status",
        "sup_status",
        "star_rating",
      ],
    },
    {
      id: "task_reviews",
      label: "Task Reviews",
      description: "Employee and supervisor comments and review status.",
      fieldKeys: [
        "task_name",
        "employee_name",
        "emp_comment",
        "sup_comment",
        "sup_review_status",
        "star_rating",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description: "Choose any available task fields and design your email.",
      isCustom: true,
    },
  ],
  tasks_supervisor: [
    {
      id: "task_progress",
      label: "Task Progress",
      description: "Assigned tasks, due dates, status and completion.",
      fieldKeys: [
        "task_id",
        "employee_id",
        "employee_name",
        "task_title",
        "start_date",
        "due_date",
        "status",
        "percentage",
      ],
    },
    {
      id: "status_update",
      label: "Status Update",
      description: "Task descriptions, progress and current status.",
      fieldKeys: [
        "task_id",
        "task_title",
        "description",
        "status",
        "percentage",
        "progress_percentage",
        "updated_at",
      ],
    },
    {
      id: "custom",
      label: "Create Custom Report",
      description: "Choose any available task fields and design your email.",
      isCustom: true,
    },
  ],
};
const SEND_TO_TYPES = ["Specific Users", "Projects", "Groups", "All Employees"];
const FREQUENCY_OPTIONS = [
  "Daily",
  "Weekly",
  "Fortnightly",
  "Monthly",
  "Quarterly",
  "Every 6 Months",
  "Yearly",
];
const REPORT_PERIOD_OPTIONS = [
  "Daily",
  "Weekly",
  "Fortnightly",
  "Monthly",
  "Every 6 Months",
  "Yearly",
];
const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const CUSTOM_REPORT_TYPE = {
  id: "custom_all",
  value: "custom_all",
  label: "Custom Report (All Fields)",
  description: "Create a report using any field from any report type.",
};
const REPORT_TYPES_PER_PAGE = 3;
const CATEGORIES_PER_PAGE = 3;

/* Soft color accents for report-type cards (cycles if more than 6) */
const REPORT_TYPE_COLORS = ["purple", "teal", "blue", "orange", "pink", "cyan"];

function formatDateLabel(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatInputDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getRollingReportRange(period, referenceDate = new Date()) {
  const end = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1,
  );
  let start;
  if (period === "Daily") {
    start = new Date(end);
  } else if (period === "Weekly" || period === "Fortnightly") {
    start = new Date(end);
    start.setDate(start.getDate() - (period === "Weekly" ? 6 : 13));
  } else if (period === "Monthly") {
    const previousMonthEnd = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      0,
    );
    start = new Date(
      previousMonthEnd.getFullYear(),
      previousMonthEnd.getMonth(),
      1,
    );
    end.setTime(previousMonthEnd.getTime());
  } else if (period === "Every 6 Months") {
    const previousMonthEnd = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      0,
    );
    start = new Date(
      previousMonthEnd.getFullYear(),
      previousMonthEnd.getMonth() - 5,
      1,
    );
    end.setTime(previousMonthEnd.getTime());
  } else {
    const previousYearEnd = new Date(referenceDate.getFullYear(), 0, 0);
    start = new Date(previousYearEnd.getFullYear(), 0, 1);
    end.setTime(previousYearEnd.getTime());
  }
  return { startDate: formatInputDate(start), endDate: formatInputDate(end) };
}

function formatFrequencyLabel(value) {
  const labels = { six_months: "Every 6 Months", yearly: "Yearly" };
  return (
    labels[value] ||
    `${value?.[0]?.toUpperCase() || "W"}${value?.slice(1) || "eekly"}`
  );
}

function parseChips(rawValue) {
  return rawValue
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getReportCategories(reportType) {
  if (reportType === "custom_all") {
    return [
      {
        id: "custom_all",
        label: "All Fields Custom Report",
        description: "Select any fields from any report type.",
        isCustom: true,
      },
    ];
  }
  return CATEGORY_TEMPLATES[reportType] || CATEGORY_TEMPLATES.employees;
}

function getReportFields(reportType, categoryId) {
  if (reportType === "custom_all") return [];
  const fields = SUB_OPTIONS[reportType] || [];
  const category = getReportCategories(reportType).find(
    (item) => item.id === categoryId,
  );
  if (!category?.fieldKeys) return fields;
  const keys = new Set(category.fieldKeys);
  const filtered = fields.filter((field) => keys.has(field.key));
  return filtered;
}

function buildApiHeaders(employeeId, orgId) {
  return {
    "x-api-key":
      process.env.NEXT_PUBLIC_API_KEY || process.env.REACT_APP_API_KEY || "",
    "x-employee-id": employeeId,
    "x-org-id": orgId,
    Accept: "application/json",
  };
}

function EmailManagementLogs({ view }) {
  const isDelivered = view === "delivered";
  const title = isDelivered ? "Delivered Mail Logs" : "Failed Mail Logs";
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("30");
  const columns = isDelivered
    ? ["Recipient", "Subject", "Mail type", "Sent at", "Status"]
    : ["Recipient", "Subject", "Mail type", "Attempted at", "Failure reason"];
  const StatusIcon = isDelivered
    ? MdIcons.MdOutlineCheckCircle
    : MdIcons.MdOutlineErrorOutline;

  return (
    <div
      className={`em-page em-logs-page ${
        isDelivered ? "is-delivered" : "is-failed"
      }`}
    >
      <header className="em-logs-header">
        <div>
          <span className="em-logs-eyebrow">EMAIL OPERATIONS</span>
          <h1>{title}</h1>
          <p>
            Review delivery activity and troubleshoot messages sent from your
            organization.
          </p>
        </div>
        <div
          className={`em-logs-status-icon ${
            isDelivered ? "success" : "error"
          }`}
          aria-hidden="true"
        >
          <StatusIcon size={24} />
        </div>
      </header>

      <section className="em-logs-summary" aria-label="Mail log summary">
        <article className="em-logs-summary-card">
          <span>Total messages</span>
          <strong>—</strong>
          <small>For the selected period</small>
        </article>
        <article className="em-logs-summary-card">
          <span>
            {isDelivered ? "Successfully delivered" : "Delivery failures"}
          </span>
          <strong>—</strong>
          <small>
            {isDelivered ? "Confirmed by mail service" : "Need attention"}
          </small>
        </article>
        <article className="em-logs-summary-card">
          <span>
            {isDelivered ? "Delivery rate" : "Most recent failure"}
          </span>
          <strong>—</strong>
          <small>
            {isDelivered ? "Across all messages" : "No event data available"}
          </small>
        </article>
      </section>

      <section className="em-logs-table-card">
        <div className="em-logs-toolbar">
          <div>
            <h2>Message activity</h2>
            <p>Search and review individual email events.</p>
          </div>
          <div className="em-logs-filters">
            <label className="em-logs-search">
              <MdIcons.MdOutlineSearch size={19} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search recipients or subject"
                aria-label="Search mail logs"
              />
            </label>
            <label className="em-logs-period">
              <MdIcons.MdOutlineCalendarToday size={17} aria-hidden="true" />
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label="Mail log time period"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </label>
          </div>
        </div>

        <div className="em-logs-table-wrap">
          <table className="em-logs-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={columns.length}>
                  <div className="em-logs-empty">
                    <span
                      className={`em-logs-empty-icon ${
                        isDelivered ? "success" : "error"
                      }`}
                      aria-hidden="true"
                    >
                      <StatusIcon size={25} />
                    </span>
                    <h3>
                      No {isDelivered ? "delivery" : "failure"} events available
                    </h3>
                    <p>
                      This view is ready for mail activity. Log data will appear
                      here when delivery logging is connected.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function EmailManagementConfiguration() {
  const { user, hydrated } = useAuth();
  const employeeId = user?.employeeId ?? user?.id ?? "";
  const orgId = user?.orgId ?? user?.org_id ?? "";
  const userEmail = user?.email || "";
  // Add custom_all as a top-level report type
  const ALL_REPORT_TYPES = useMemo(
    () => [CUSTOM_REPORT_TYPE, ...(REPORT_TYPES || [])],
    [REPORT_TYPES],
  );
  const [selectedReportType, setSelectedReportType] = useState("attendance");
  const [customSourceIndex, setCustomSourceIndex] = useState(0);
  const [customReportFieldsByType, setCustomReportFieldsByType] = useState({});
  const [reportTypePage, setReportTypePage] = useState(0);
  const [selectedCategory, setSelectedCategory] =
    useState("attendance_summary");
  const [categoryPage, setCategoryPage] = useState(0);
  const [selectedFields, setSelectedFields] = useState(
    getReportFields("attendance", "attendance_summary")
      .slice(0, 7)
      .map((field) => field.key),
  );
  const [projects, setProjects] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [groupEmails, setGroupEmails] = useState([]);
  const [groupEmailInput, setGroupEmailInput] = useState("");
  const [editingGroupId, setEditingGroupId] = useState("");
  const [savingGroup, setSavingGroup] = useState(false);
  const [sendToType, setSendToType] = useState("Specific Users");
  const [sendToValues, setSendToValues] = useState([]);
  const [sendToInput, setSendToInput] = useState("");
  const [recipientSuggestions, setRecipientSuggestions] = useState([]);
  const [ccValues, setCcValues] = useState([]);
  const [ccInput, setCcInput] = useState("");
  const [bccValues, setBccValues] = useState([]);
  const [bccInput, setBccInput] = useState("");
  const [frequency, setFrequency] = useState("Weekly");
  const [reportPeriod, setReportPeriod] = useState("Weekly");
  const [repeatOn, setRepeatOn] = useState(["Monday"]);
  const [monthlyDay, setMonthlyDay] = useState(new Date().getDate());
  const [time, setTime] = useState("09:00");
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  });
  const { startDate: reportStartDate, endDate: reportEndDate } =
    getRollingReportRange(reportPeriod);
  const [endAfterOccurrences, setEndAfterOccurrences] = useState(10);
  const [noEndDate, setNoEndDate] = useState(true);
  const [emailSubject, setEmailSubject] = useState("Attendance Report");
  const [emailBody, setEmailBody] = useState(
    "Please find attached the selected report fields for the scheduled period.",
  );
  const [attachmentFormat, setAttachmentFormat] = useState("excel");
  const [sendingEnabled, setSendingEnabled] = useState(true);
  const [previewRows, setPreviewRows] = useState([]);
  const [previewTotalRows, setPreviewTotalRows] = useState(0);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [scheduleId, setScheduleId] = useState("");

  const loadSchedule = (schedule) => {
    if (!schedule) return;
    setScheduleId(String(schedule.id));
    setSelectedReportType(schedule.reportType);
    setSelectedCategory(
      schedule.categoryId || getReportCategories(schedule.reportType)[0]?.id,
    );
    setSelectedFields(schedule.fields || []);
    if (schedule.reportType === "custom_all") {
      const sourceFields =
        schedule.reportFieldsByType ||
        Object.fromEntries(
          (schedule.reportSources || []).map((source) => [
            source.reportType,
            source.fields,
          ]),
        );
      const firstSourceIndex = Math.max(
        0,
        REPORT_TYPES.findIndex((type) => sourceFields[type.value]?.length),
      );
      setCustomReportFieldsByType(sourceFields);
      setCustomSourceIndex(firstSourceIndex);
      setSelectedFields(
        sourceFields[REPORT_TYPES[firstSourceIndex]?.value] || [],
      );
    } else {
      setCustomReportFieldsByType({});
    }
    setSelectedProjects(schedule.projects || []);
    setSelectedGroupIds(schedule.groupIds || []);
    setSendToType(
      {
        specific: "Specific Users",
        groups: "Groups",
        projects: "Projects",
        all: "All Employees",
      }[schedule.recipientType] || "Specific Users",
    );
    setSendToValues(schedule.recipients || []);
    setCcValues(schedule.cc || []);
    setBccValues(schedule.bcc || []);
    setEmailSubject(schedule.subject || "Report email");
    setEmailBody(schedule.body || "");
    setAttachmentFormat(schedule.attachmentFormat === "pdf" ? "pdf" : "excel");
    setFrequency(formatFrequencyLabel(schedule.frequency || "weekly"));
    setReportPeriod(
      formatFrequencyLabel(
        schedule.reportPeriod || schedule.frequency || "weekly",
      ),
    );
    setRepeatOn(
      Array.isArray(schedule.repeatOn)
        ? schedule.repeatOn
        : [schedule.repeatOn || "Monday"],
    );
    setMonthlyDay(
      schedule.dayOfMonth ||
        new Date(schedule.startDate || startDate).getDate(),
    );
    setTime(schedule.time || "09:00");
    setStartDate(schedule.startDate || startDate);
    setNoEndDate(schedule.noEndDate !== false);
    setEndAfterOccurrences(schedule.endAfterOccurrences || 1);
    setSendingEnabled(schedule.enabled !== false);
  };

  useEffect(() => {
    if (!hydrated || !orgId) return;
    let active = true;
    const headers = buildApiHeaders(employeeId, orgId);
    const optionsRequest = axios.get(
      `${getApiBase()}/api/email-reports/options`,
      {
        withCredentials: true,
        headers,
      },
    );
    const schedulesRequest = axios.get(`${getApiBase()}/api/email-reports`, {
      withCredentials: true,
      headers,
    });
    Promise.all([optionsRequest, schedulesRequest])
      .then(([optionsResponse, schedulesResponse]) => {
        if (!active) return;
        setProjects(optionsResponse.data?.projects || []);
        const savedSchedules = Array.isArray(schedulesResponse.data)
          ? schedulesResponse.data
          : [];
        setSchedules(savedSchedules);
        setGroups(optionsResponse.data?.groups || []);
      })
      .catch((error) => {
        if (active)
          setPageError(
            error.response?.data?.message ||
              "Unable to load email report configuration.",
          );
      });
    return () => {
      active = false;
    };
  }, [hydrated, orgId, employeeId]);

  useEffect(() => {
    const query = sendToInput.trim();
    if (
      !hydrated ||
      !orgId ||
      sendToType !== "Specific Users" ||
      query.length < 2
    ) {
      setRecipientSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      axios
        .get(`${getApiBase()}/api/report/search-employees`, {
          params: { q: query, limit: 8 },
          withCredentials: true,
          headers: buildApiHeaders(employeeId, orgId),
        })
        .then((response) =>
          setRecipientSuggestions(
            Array.isArray(response.data) ? response.data : [],
          ),
        )
        .catch(() => setRecipientSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [hydrated, orgId, employeeId, sendToType, sendToInput]);

  /* ── Report types pagination ── */
  const totalReportPages = Math.max(
    1,
    Math.ceil((ALL_REPORT_TYPES.length || 0) / REPORT_TYPES_PER_PAGE),
  );

  const visibleReportTypes = useMemo(() => {
    const list = ALL_REPORT_TYPES;
    const start = reportTypePage * REPORT_TYPES_PER_PAGE;
    return list.slice(start, start + REPORT_TYPES_PER_PAGE).map((type, i) => ({
      ...type,
      colorKey:
        REPORT_TYPE_COLORS[
          (reportTypePage * REPORT_TYPES_PER_PAGE + i) %
            REPORT_TYPE_COLORS.length
        ],
    }));
  }, [reportTypePage, ALL_REPORT_TYPES]);

  const reportCategories = useMemo(
    () => getReportCategories(selectedReportType),
    [selectedReportType],
  );

  const totalCategoryPages = Math.max(
    1,
    Math.ceil(reportCategories.length / CATEGORIES_PER_PAGE),
  );

  const visibleCategories = useMemo(() => {
    const start = categoryPage * CATEGORIES_PER_PAGE;
    return reportCategories.slice(start, start + CATEGORIES_PER_PAGE);
  }, [categoryPage, reportCategories]);

  const categoryLabel = useMemo(() => {
    const found = reportCategories.find((item) => item.id === selectedCategory);
    return found?.label || reportCategories[0]?.label || "Report";
  }, [reportCategories, selectedCategory]);

  const availableReportFields = useMemo(
    () =>
      selectedReportType === "custom_all"
        ? SUB_OPTIONS[REPORT_TYPES[customSourceIndex]?.value] || []
        : getReportFields(selectedReportType, selectedCategory),
    [selectedReportType, selectedCategory, customSourceIndex],
  );

  const selectedFieldDetails = useMemo(() => {
    if (selectedReportType !== "custom_all") {
      return availableReportFields.filter((field) =>
        selectedFields.includes(field.key),
      );
    }

    const allSelected = {
      ...customReportFieldsByType,
      [REPORT_TYPES[customSourceIndex]?.value]: selectedFields,
    };
    const fieldMap = new Map();
    Object.entries(allSelected).forEach(([reportType, keys]) => {
      (SUB_OPTIONS[reportType] || []).forEach((field) => {
        if (keys.includes(field.key) && !fieldMap.has(field.key)) {
          fieldMap.set(field.key, field);
        }
      });
    });
    return [{ key: "report_type", label: "Report Type" }, ...fieldMap.values()];
  }, [
    selectedReportType,
    availableReportFields,
    selectedFields,
    customReportFieldsByType,
    customSourceIndex,
  ]);

  const activeCustomReportType =
    REPORT_TYPES[customSourceIndex] || REPORT_TYPES[0];
  const customReportSources = useMemo(() => {
    if (selectedReportType !== "custom_all") return [];
    const selections = {
      ...customReportFieldsByType,
      [activeCustomReportType.value]: selectedFields,
    };
    return REPORT_TYPES.filter((type) => selections[type.value]?.length).map(
      (type) => ({
        reportType: type.value,
        reportLabel: type.label,
        fields: selections[type.value],
      }),
    );
  }, [
    selectedReportType,
    customReportFieldsByType,
    activeCustomReportType,
    selectedFields,
  ]);

  const reportFieldKeys = useMemo(
    () =>
      selectedReportType === "custom_all"
        ? [...new Set(customReportSources.flatMap((source) => source.fields))]
        : selectedFields,
    [selectedReportType, customReportSources, selectedFields],
  );

  const previewGroups = useMemo(() => {
    if (selectedReportType === "custom_all") {
      return customReportSources.map((source) => ({
        key: source.reportType,
        label: source.reportLabel,
        fields: (SUB_OPTIONS[source.reportType] || []).filter((field) =>
          source.fields.includes(field.key),
        ),
        rows: previewRows.filter(
          (row) => row.report_type === source.reportLabel,
        ),
      }));
    }
    const report = ALL_REPORT_TYPES.find(
      (item) => item.value === selectedReportType,
    );
    return [
      {
        key: selectedReportType,
        label: report?.label || categoryLabel,
        fields: selectedFieldDetails,
        rows: previewRows,
      },
    ];
  }, [
    selectedReportType,
    customReportSources,
    previewRows,
    ALL_REPORT_TYPES,
    categoryLabel,
    selectedFieldDetails,
  ]);

  const buildSchedulePayload = (overrides = {}) => ({
    id: scheduleId || undefined,
    reportType: selectedReportType,
    categoryId: selectedCategory,
    fields: reportFieldKeys,
    reportSources: customReportSources,
    projects: sendToType === "Projects" ? selectedProjects : [],
    groupIds: selectedGroupIds,
    recipientType: {
      "Specific Users": "specific",
      Projects: "projects",
      Groups: "groups",
      "All Employees": "all",
    }[sendToType],
    recipients: sendToValues,
    cc: ccValues,
    bcc: bccValues,
    subject: emailSubject,
    body: emailBody,
    attachmentFormat,
    frequency,
    reportPeriod,
    repeatOn,
    dayOfMonth: monthlyDay,
    time,
    startDate,
    reportStartDate,
    reportEndDate,
    noEndDate,
    endAfterOccurrences,
    enabled: sendingEnabled,
    ...overrides,
  });

  useEffect(() => {
    if (!hydrated || !orgId) return;
    if (!reportFieldKeys.length) {
      setPreviewRows([]);
      setPreviewTotalRows(0);
      setPreviewError("Select at least one report field.");
      setPreviewLoading(false);
      return;
    }
    if (reportStartDate && reportEndDate && reportEndDate < reportStartDate) {
      setPreviewRows([]);
      setPreviewTotalRows(0);
      setPreviewError("Report period end must be on or after the start date.");
      setPreviewLoading(false);
      return;
    }
    let active = true;
    setPreviewLoading(true);
    setPreviewError("");
    setPreviewTotalRows(0);
    const params = new URLSearchParams({
      reportType: selectedReportType,
      categoryId: selectedCategory,
      fields: reportFieldKeys.join(","),
      reportSources: JSON.stringify(customReportSources),
      startDate: reportStartDate,
      endDate: reportEndDate,
      projects: (sendToType === "Projects" ? selectedProjects : []).join(","),
    });
    axios
      .get(`${getApiBase()}/api/email-reports/preview?${params}`, {
        withCredentials: true,
        headers: buildApiHeaders(employeeId, orgId),
      })
      .then((response) => {
        if (active) {
          setPreviewRows(response.data?.rows || []);
          setPreviewTotalRows(
            response.data?.totalRows ?? response.data?.rows?.length ?? 0,
          );
        }
      })
      .catch((error) => {
        if (active) {
          setPreviewRows([]);
          setPreviewTotalRows(0);
          setPreviewError(
            error.response?.data?.message || "Unable to load report preview.",
          );
        }
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    hydrated,
    orgId,
    selectedReportType,
    selectedCategory,
    selectedFields,
    reportFieldKeys,
    customReportSources,
    reportStartDate,
    reportEndDate,
    selectedProjects,
  ]);

  const handleSave = async () => {
    if (
      attachmentFormat === "pdf" &&
      reportFieldKeys.length + (selectedReportType === "custom_all" ? 1 : 0) >
        13
    ) {
      setPageError(
        "PDF email attachments are limited to 13 columns. Remove some fields first.",
      );
      return;
    }
    if (
      ["Weekly", "Fortnightly"].includes(frequency) &&
      repeatOn.length === 0
    ) {
      setPageError("Select at least one day for weekly delivery.");
      return;
    }
    if (!reportFieldKeys.length || reportEndDate < reportStartDate) {
      setPageError(
        !reportFieldKeys.length
          ? "Select at least one report field."
          : "Report period end must be on or after the start date.",
      );
      return;
    }
    setSaving(true);
    setPageError("");
    try {
      const { data } = await axios.post(
        `${getApiBase()}/api/email-reports`,
        buildSchedulePayload(),
        { withCredentials: true, headers: buildApiHeaders(employeeId, orgId) },
      );
      setScheduleId(String(data.id));
      const { data: saved } = await axios.get(
        `${getApiBase()}/api/email-reports`,
        {
          withCredentials: true,
          headers: buildApiHeaders(employeeId, orgId),
        },
      );
      setSchedules(Array.isArray(saved) ? saved : []);
      setPageError("Configuration saved.");
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to save configuration.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateGroup = async () => {
    const emails = Array.from(
      new Set([...groupEmails, ...parseChips(groupEmailInput)]),
    );
    if (!groupName.trim() || !emails.length) {
      setPageError("Enter a group name and at least one email address.");
      return;
    }
    setSavingGroup(true);
    setPageError("");
    try {
      const { data } = await axios({
        method: editingGroupId ? "put" : "post",
        url: editingGroupId
          ? `${getApiBase()}/api/email-reports/groups/${editingGroupId}`
          : `${getApiBase()}/api/email-reports/groups`,
        data: { name: groupName.trim(), emails },
        withCredentials: true,
        headers: buildApiHeaders(employeeId, orgId),
      });
      setGroups((current) =>
        editingGroupId
          ? current.map((group) =>
              String(group.id) === String(data.id) ? data : group,
            )
          : [...current, data],
      );
      setSelectedGroupIds((current) => [
        ...new Set([...current, String(data.id)]),
      ]);
      setEditingGroupId("");
      setGroupName("");
      setGroupEmails([]);
      setGroupEmailInput("");
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to create recipient group.",
      );
    } finally {
      setSavingGroup(false);
    }
  };

  const handleEditGroup = (group) => {
    setEditingGroupId(String(group.id));
    setGroupName(group.name);
    setGroupEmails(group.emails || []);
    setGroupEmailInput("");
    setPageError("");
  };

  const handleDeleteGroup = async (group) => {
    if (!window.confirm(`Delete recipient group "${group.name}"?`)) return;
    try {
      await axios.delete(
        `${getApiBase()}/api/email-reports/groups/${group.id}`,
        {
          withCredentials: true,
          headers: buildApiHeaders(employeeId, orgId),
        },
      );
      setGroups((current) =>
        current.filter((item) => String(item.id) !== String(group.id)),
      );
      setSelectedGroupIds((current) =>
        current.filter((id) => id !== String(group.id)),
      );
      if (String(group.id) === editingGroupId) {
        setEditingGroupId("");
        setGroupName("");
        setGroupEmails([]);
      }
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to delete recipient group.",
      );
    }
  };

  const handleTestEmail = async () => {
    if (
      attachmentFormat === "pdf" &&
      reportFieldKeys.length + (selectedReportType === "custom_all" ? 1 : 0) >
        13
    ) {
      setPageError(
        "PDF email attachments are limited to 13 columns. Remove some fields first.",
      );
      return;
    }
    if (!reportFieldKeys.length || reportEndDate < reportStartDate) {
      setPageError(
        !reportFieldKeys.length
          ? "Select at least one report field."
          : "Report period end must be on or after the start date.",
      );
      return;
    }
    if (!userEmail) {
      setPageError(
        "Your account does not have an email address for the test message.",
      );
      return;
    }
    setTesting(true);
    setPageError("");
    try {
      await axios.post(
        `${getApiBase()}/api/email-reports/test`,
        buildSchedulePayload({
          id: undefined,
          recipientType: "specific",
          recipients: [userEmail],
          cc: [],
          bcc: [],
        }),
        { withCredentials: true, headers: buildApiHeaders(employeeId, orgId) },
      );
      setPageError(`Test email sent to ${userEmail}.`);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to send test email.",
      );
    } finally {
      setTesting(false);
    }
  };

  const handleDownload = async () => {
    if (!reportFieldKeys.length || reportEndDate < reportStartDate) {
      setPageError(
        !reportFieldKeys.length
          ? "Select at least one report field."
          : "Report period end must be on or after the start date.",
      );
      return;
    }
    try {
      const params = new URLSearchParams({
        reportType: selectedReportType,
        categoryId: selectedCategory,
        fields: reportFieldKeys.join(","),
        reportSources: JSON.stringify(customReportSources),
        startDate: reportStartDate,
        endDate: reportEndDate,
        projects: (sendToType === "Projects" ? selectedProjects : []).join(","),
      });
      const response = await axios.get(
        `${getApiBase()}/api/email-reports/download?${params}`,
        {
          responseType: "blob",
          withCredentials: true,
          headers: buildApiHeaders(employeeId, orgId),
        },
      );
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(response.data);
      link.download = `${selectedReportType}_report.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(link.href);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to download report.",
      );
    }
  };

  const handleDownloadPdf = async () => {
    const columnCount =
      reportFieldKeys.length + (selectedReportType === "custom_all" ? 1 : 0);
    if (columnCount > 13) {
      setPageError(
        "PDF export supports a maximum of 13 columns. Remove some fields first.",
      );
      return;
    }
    if (!reportFieldKeys.length || reportEndDate < reportStartDate) {
      setPageError(
        !reportFieldKeys.length
          ? "Select at least one report field."
          : "Report period end must be on or after the start date.",
      );
      return;
    }
    setDownloadingPdf(true);
    setPageError("");
    try {
      const params = new URLSearchParams({
        reportType: selectedReportType,
        categoryId: selectedCategory,
        fields: reportFieldKeys.join(","),
        reportSources: JSON.stringify(customReportSources),
        startDate: reportStartDate,
        endDate: reportEndDate,
        projects: (sendToType === "Projects" ? selectedProjects : []).join(","),
      });
      const response = await axios.get(
        `${getApiBase()}/api/email-reports/download-pdf?${params}`,
        {
          responseType: "blob",
          withCredentials: true,
          headers: buildApiHeaders(employeeId, orgId),
        },
      );
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(response.data);
      link.download = `${selectedReportType}_report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(link.href);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to download PDF report.",
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleScheduleStatus = async (enabled) => {
    setSendingEnabled(enabled);
    if (!scheduleId) return;
    try {
      await axios.patch(
        `${getApiBase()}/api/email-reports/${scheduleId}/status`,
        { enabled },
        { withCredentials: true, headers: buildApiHeaders(employeeId, orgId) },
      );
      setSchedules((items) =>
        items.map((item) =>
          item.id === Number(scheduleId) ? { ...item, enabled } : item,
        ),
      );
    } catch (error) {
      setSendingEnabled(!enabled);
      setPageError(
        error.response?.data?.message || "Unable to update schedule status.",
      );
    }
  };

  const handleReportTypeChange = (reportType) => {
    const nextCategories = getReportCategories(reportType);
    const nextCategory = nextCategories[0];
    setSelectedReportType(reportType);
    setSelectedCategory(nextCategory.id);
    setCategoryPage(0);
    setCustomReportFieldsByType({});
    if (reportType === "custom_all") {
      setCustomSourceIndex(0);
      setSelectedFields([]);
    } else {
      setSelectedFields(
        getReportFields(reportType, nextCategory.id)
          .slice(0, 7)
          .map((field) => field.key),
      );
    }
    // Use ALL_REPORT_TYPES for label lookup
    setEmailSubject(
      `${ALL_REPORT_TYPES.find((item) => item.value === reportType)?.label || "Report"} Report`,
    );
  };

  const handleCustomSourceChange = (index) => {
    const nextIndex = Math.max(0, Math.min(REPORT_TYPES.length - 1, index));
    const nextReportType = REPORT_TYPES[nextIndex]?.value;
    setCustomSourceIndex(nextIndex);
    setSelectedFields(customReportFieldsByType[nextReportType] || []);
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedFields(
      getReportFields(selectedReportType, categoryId)
        .slice(0, 7)
        .map((field) => field.key),
    );
  };

  const toggleReportField = (fieldKey) => {
    const nextFields = selectedFields.includes(fieldKey)
      ? selectedFields.filter((key) => key !== fieldKey)
      : [...selectedFields, fieldKey];
    setSelectedFields(nextFields);
    if (selectedReportType === "custom_all" && activeCustomReportType) {
      setCustomReportFieldsByType((current) => ({
        ...current,
        [activeCustomReportType.value]: nextFields,
      }));
    }
  };

  const previewSubject = useMemo(() => {
    const report = (REPORT_TYPES || []).find(
      (item) =>
        item.id === selectedReportType || item.value === selectedReportType,
    );
    const reportLabel = report?.label || "Report";
    return `${emailSubject || reportLabel} — ${formatDateLabel(reportStartDate)}${
      reportEndDate ? ` to ${formatDateLabel(reportEndDate)}` : ""
    }`;
  }, [selectedReportType, emailSubject, reportStartDate, reportEndDate]);

  const handleToggleOption = (value, setValues) => {
    setValues((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value],
    );
  };

  const handleRemoveChip = (value, setValues) => {
    setValues((prev) => prev.filter((item) => item !== value));
  };

  const renderChips = (items, removeFn) => (
    <div className="em-chip-list">
      {items.map((item) => (
        <div key={item} className="em-chip">
          <span>{item}</span>
          <button type="button" onClick={() => removeFn(item)}>
            &times;
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="em-page">
      <div className="em-header">
        <div>
          <h1>Email Report Configuration</h1>
          <p>
            Configure and schedule automated emails for any report to
            individuals, groups or all employees.
          </p>
        </div>
        <div className="em-actions">
          <button
            type="button"
            className="em-btn em-btn-secondary"
            disabled={!sendingEnabled || testing || !userEmail}
            onClick={handleTestEmail}
          >
            {testing ? "Sending Test..." : "Test Email"}
          </button>
          <button
            type="button"
            className="em-btn em-btn-primary"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </div>

      {pageError && (
        <p className="em-feedback" role="status">
          {pageError}
        </p>
      )}

      <div className="em-saved-config">
        <label htmlFor="em-schedule-select">Saved configurations</label>
        <select
          id="em-schedule-select"
          value={scheduleId}
          onChange={(event) => {
            const selected = schedules.find(
              (item) => String(item.id) === event.target.value,
            );
            if (selected) loadSchedule(selected);
            else setScheduleId("");
          }}
        >
          <option value="">New configuration</option>
          {schedules.map((schedule) => (
            <option key={schedule.id} value={schedule.id}>
              {schedule.subject || `${schedule.reportType} report`} (#
              {schedule.id})
            </option>
          ))}
        </select>
      </div>

      <div className="em-grid">
        <div className="em-form-panel">
          {/* ── 1. Select Report Type ── */}
          <section className="em-section">
            <div className="em-step-number">1</div>
            <div className="em-section-header">
              <h2>Select Report Type</h2>
            </div>

            <div className="em-report-type-wrap">
              <div className="em-report-type-grid">
                {visibleReportTypes.map((type) => {
                  const typeId = type.id ?? type.value;
                  return (
                    <button
                      key={typeId}
                      type="button"
                      className={`em-option-card color-${type.colorKey} ${
                        selectedReportType === typeId ? "selected" : ""
                      }`}
                      onClick={() => handleReportTypeChange(type.value)}
                    >
                      <div className="em-option-card-top">
                        <span
                          className={`em-option-dot dot-${type.colorKey}`}
                        />
                        <span className="em-option-label">{type.label}</span>
                      </div>
                      <span className="em-option-subtitle">
                        {type.subtitle || type.description || ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              {totalReportPages > 1 && (
                <div className="em-report-type-nav">
                  <span className="em-report-type-nav-info">
                    {reportTypePage + 1} / {totalReportPages}
                  </span>
                  <div className="em-report-type-nav-btns">
                    <button
                      type="button"
                      className="em-nav-btn"
                      disabled={reportTypePage === 0}
                      onClick={() =>
                        setReportTypePage((p) => Math.max(0, p - 1))
                      }
                      aria-label="Previous report types"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="em-nav-btn"
                      disabled={reportTypePage >= totalReportPages - 1}
                      onClick={() =>
                        setReportTypePage((p) =>
                          Math.min(totalReportPages - 1, p + 1),
                        )
                      }
                      aria-label="Next report types"
                    >
                      ›
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ── 2. Choose Custom Report Category ── */}
          <section className="em-section">
            <div className="em-step-number">2</div>
            <div className="em-section-header">
              <h2>
                {selectedReportType === "custom_all"
                  ? "Choose Report Type"
                  : "Choose Report Category"}
              </h2>
            </div>

            {selectedReportType === "custom_all" ? (
              <div className="em-custom-source-picker">
                <label htmlFor="em-custom-source">Report type fields</label>
                <select
                  id="em-custom-source"
                  value={customSourceIndex}
                  onChange={(event) =>
                    handleCustomSourceChange(Number(event.target.value))
                  }
                >
                  {REPORT_TYPES.map((type, index) => (
                    <option key={type.value} value={index}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <div className="em-report-type-nav">
                  <span className="em-report-type-nav-info">
                    {customSourceIndex + 1} / {REPORT_TYPES.length} report types
                  </span>
                  <div className="em-report-type-nav-btns">
                    <button
                      type="button"
                      className="em-nav-btn"
                      disabled={customSourceIndex === 0}
                      onClick={() =>
                        handleCustomSourceChange(customSourceIndex - 1)
                      }
                      aria-label="Previous custom report type"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="em-nav-btn"
                      disabled={customSourceIndex >= REPORT_TYPES.length - 1}
                      onClick={() =>
                        handleCustomSourceChange(customSourceIndex + 1)
                      }
                      aria-label="Next custom report type"
                    >
                      ›
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="em-category-wrap">
                <div className="em-category-grid">
                  {visibleCategories.map((category) => {
                    const isNew = category.isCustom;
                    const isSelected = selectedCategory === category.id;

                    return (
                      <button
                        key={category.id}
                        type="button"
                        className={`em-category-card ${
                          isSelected ? "selected" : ""
                        } ${isNew ? "em-new-category" : ""}`}
                        onClick={() => {
                          handleCategoryChange(category.id);
                        }}
                      >
                        <div className="em-category-card-top">
                          <span
                            className={`em-category-dot ${
                              isNew ? "dot-new" : `dot-${category.id}`
                            }`}
                          />
                          <strong>{category.label}</strong>
                        </div>
                        <p>{category.description}</p>
                      </button>
                    );
                  })}
                </div>

                {totalCategoryPages > 1 && (
                  <div className="em-report-type-nav">
                    <span className="em-report-type-nav-info">
                      {categoryPage + 1} / {totalCategoryPages}
                    </span>
                    <div className="em-report-type-nav-btns">
                      <button
                        type="button"
                        className="em-nav-btn"
                        disabled={categoryPage === 0}
                        onClick={() =>
                          setCategoryPage((p) => Math.max(0, p - 1))
                        }
                        aria-label="Previous categories"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="em-nav-btn"
                        disabled={categoryPage >= totalCategoryPages - 1}
                        onClick={() =>
                          setCategoryPage((p) =>
                            Math.min(totalCategoryPages - 1, p + 1),
                          )
                        }
                        aria-label="Next categories"
                      >
                        ›
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ── 3. Report Options ── */}
          <section className="em-section">
            <div className="em-step-number">3</div>
            <div className="em-section-header">
              <h2>
                {selectedReportType === "custom_all"
                  ? `${activeCustomReportType.label} Fields`
                  : "Report Options"}
              </h2>
            </div>

            <div className="em-field-row">
              <label>
                {selectedReportType === "custom_all"
                  ? `${activeCustomReportType.label} Available Fields`
                  : "Available Report Fields"}
                <span className="em-field-count">
                  {selectedReportType === "custom_all"
                    ? selectedFields.length
                    : selectedFieldDetails.length}{" "}
                  selected
                </span>
              </label>
              <div className="em-report-fields-grid">
                {availableReportFields.map((field) => (
                  <label
                    key={field.key}
                    className={`em-report-field-option ${
                      selectedFields.includes(field.key) ? "selected" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(field.key)}
                      onChange={() => toggleReportField(field.key)}
                    />
                    <span>{field.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="em-field-row">
              <label htmlFor="em-report-period">Report Data Period</label>
              <select
                id="em-report-period"
                value={reportPeriod}
                onChange={(event) => setReportPeriod(event.target.value)}
              >
                {REPORT_PERIOD_OPTIONS.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
              <p className="em-recipient-note">
                Uses the latest completed period:{" "}
                {formatDateLabel(reportStartDate)} to{" "}
                {formatDateLabel(reportEndDate)}.
              </p>
            </div>

            <div className="em-email-editor">
              <div className="em-editor-heading">
                <div>
                  <h3>Email Content</h3>
                  <p>
                    Write the subject and message that recipients will receive.
                  </p>
                </div>
                <label className="em-send-toggle">
                  <input
                    type="checkbox"
                    checked={sendingEnabled}
                    onChange={(event) =>
                      handleScheduleStatus(event.target.checked)
                    }
                  />
                  <span>
                    {sendingEnabled ? "Sending enabled" : "Sending stopped"}
                  </span>
                </label>
              </div>
              <div className="em-editor-grid">
                <div className="em-editor-form">
                  <label>
                    Subject
                    <input
                      type="text"
                      value={emailSubject}
                      onChange={(event) => setEmailSubject(event.target.value)}
                      placeholder="Enter email subject"
                    />
                  </label>
                  <label>
                    Email message
                    <textarea
                      value={emailBody}
                      onChange={(event) => setEmailBody(event.target.value)}
                      rows={6}
                      placeholder="Write your email message"
                    />
                  </label>
                  <fieldset className="em-attachment-format">
                    <legend>Email attachment</legend>
                    <label>
                      <input
                        type="radio"
                        name="emailAttachmentFormat"
                        value="excel"
                        checked={attachmentFormat === "excel"}
                        onChange={() => setAttachmentFormat("excel")}
                      />
                      <span>Excel (.xlsx)</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="emailAttachmentFormat"
                        value="pdf"
                        checked={attachmentFormat === "pdf"}
                        onChange={() => setAttachmentFormat("pdf")}
                      />
                      <span>PDF (.pdf)</span>
                    </label>
                  </fieldset>
                  {attachmentFormat === "pdf" &&
                    reportFieldKeys.length +
                      (selectedReportType === "custom_all" ? 1 : 0) >
                      13 && (
                      <p className="em-pdf-limit-note">
                        PDF email attachments are limited to 13 columns.
                      </p>
                    )}
                </div>
                <div className="em-editor-mini-preview">
                  <span className="em-editor-preview-label">Live preview</span>
                  <strong>{emailSubject || "Untitled report email"}</strong>
                  <p>{emailBody || "Your email message will appear here."}</p>
                  <small>
                    {sendingEnabled
                      ? "This configuration will send automatically."
                      : "Sending is currently stopped."}
                  </small>
                  <small>
                    Email attachment:{" "}
                    {attachmentFormat === "pdf" ? "PDF" : "Excel"}
                  </small>
                </div>
              </div>
            </div>
          </section>

          {/* ── 4. Send To ── */}
          <section className="em-section">
            <div className="em-step-number">4</div>
            <div className="em-section-header">
              <h2>Send To</h2>
            </div>
            <div className="em-field-row em-radio-group">
              {SEND_TO_TYPES.map((option) => (
                <label key={option} className="em-radio-option">
                  <input
                    type="radio"
                    name="sendToType"
                    value={option}
                    checked={sendToType === option}
                    onChange={() => setSendToType(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {sendToType === "Specific Users" && (
              <div className="em-field-row">
                <label>Select Users or Enter Email Addresses</label>
                <div className="em-input-chip-box em-chip-input-group">
                  {renderChips(sendToValues, (item) =>
                    handleRemoveChip(item, setSendToValues),
                  )}
                  <input
                    type="text"
                    value={sendToInput}
                    onChange={(e) => setSendToInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      (() => {
                        e.preventDefault();
                        const parsed = parseChips(sendToInput);
                        if (parsed.length) {
                          setSendToValues((prev) =>
                            Array.from(new Set([...prev, ...parsed])),
                          );
                          setSendToInput("");
                        }
                      })()
                    }
                    onBlur={() => {
                      const parsed = parseChips(sendToInput);
                      if (parsed.length) {
                        setSendToValues((prev) =>
                          Array.from(new Set([...prev, ...parsed])),
                        );
                        setSendToInput("");
                      }
                    }}
                    placeholder="Search employees or enter email"
                  />
                  {recipientSuggestions.length > 0 && (
                    <div className="em-recipient-suggestions" role="listbox">
                      {recipientSuggestions.map((person) => (
                        <button
                          key={person.employee_id || person.email}
                          type="button"
                          role="option"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            const address = person.email;
                            if (address)
                              setSendToValues((current) =>
                                Array.from(new Set([...current, address])),
                              );
                            setSendToInput("");
                            setRecipientSuggestions([]);
                          }}
                        >
                          <strong>
                            {person.employee_name || person.email}
                          </strong>
                          <span>{person.email}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            {sendToType === "Projects" && (
              <div className="em-field-row">
                <label>Select Projects</label>
                <div className="em-option-chip-row">
                  {projects.map((project) => (
                    <button
                      key={project.value}
                      type="button"
                      className={`em-chip-button ${selectedProjects.includes(String(project.value)) ? "selected" : ""}`}
                      onClick={() =>
                        handleToggleOption(
                          String(project.value),
                          setSelectedProjects,
                        )
                      }
                    >
                      {project.label}
                    </button>
                  ))}
                  {!projects.length && (
                    <span className="em-empty-options">
                      No projects available
                    </span>
                  )}
                </div>
                <p className="em-recipient-note">
                  Active employees assigned to the selected projects will
                  receive this report.
                </p>
              </div>
            )}
            {sendToType === "Groups" && (
              <>
                <div className="em-field-row">
                  <label>Select Recipient Groups</label>
                  <div className="em-group-list">
                    {groups.map((group) => (
                      <div key={group.id} className="em-group-option">
                        <label className="em-group-check">
                          <input
                            type="checkbox"
                            checked={selectedGroupIds.includes(
                              String(group.id),
                            )}
                            onChange={() =>
                              handleToggleOption(
                                String(group.id),
                                setSelectedGroupIds,
                              )
                            }
                          />
                          <span>
                            <strong>{group.name}</strong>
                            <small>
                              {(group.emails || []).length} email addresses
                            </small>
                          </span>
                        </label>
                        <div className="em-group-actions">
                          <button
                            type="button"
                            onClick={() => handleEditGroup(group)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGroup(group)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                    {!groups.length && (
                      <span className="em-empty-options">
                        No groups created yet
                      </span>
                    )}
                  </div>
                </div>
                <div className="em-field-row em-group-creator">
                  <label htmlFor="em-group-name">
                    {editingGroupId
                      ? "Edit Recipient Group"
                      : "Create Recipient Group"}
                  </label>
                  <input
                    id="em-group-name"
                    type="text"
                    value={groupName}
                    onChange={(event) => setGroupName(event.target.value)}
                    placeholder="Group name"
                  />
                  <div className="em-input-chip-box em-chip-input-group">
                    {renderChips(groupEmails, (item) =>
                      handleRemoveChip(item, setGroupEmails),
                    )}
                    <input
                      type="text"
                      value={groupEmailInput}
                      onChange={(event) =>
                        setGroupEmailInput(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        const parsed = parseChips(groupEmailInput);
                        if (parsed.length)
                          setGroupEmails((current) =>
                            Array.from(new Set([...current, ...parsed])),
                          );
                        setGroupEmailInput("");
                      }}
                      onBlur={() => {
                        const parsed = parseChips(groupEmailInput);
                        if (parsed.length)
                          setGroupEmails((current) =>
                            Array.from(new Set([...current, ...parsed])),
                          );
                        setGroupEmailInput("");
                      }}
                      placeholder="Add email addresses and press Enter"
                    />
                  </div>
                  <button
                    type="button"
                    className="em-btn em-btn-secondary em-group-save"
                    onClick={handleCreateGroup}
                    disabled={savingGroup}
                  >
                    {savingGroup
                      ? "Saving..."
                      : editingGroupId
                        ? "Save Group"
                        : "Create Group"}
                  </button>
                  {editingGroupId && (
                    <button
                      type="button"
                      className="em-group-cancel"
                      onClick={() => {
                        setEditingGroupId("");
                        setGroupName("");
                        setGroupEmails([]);
                        setGroupEmailInput("");
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </>
            )}
            {sendToType === "All Employees" && (
              <p className="em-recipient-note">
                Active employees in this organization will receive the report.
              </p>
            )}
            <div className="em-field-row">
              <label>CC (Optional)</label>
              <div className="em-input-chip-box em-chip-input-group">
                {renderChips(ccValues, (item) =>
                  handleRemoveChip(item, setCcValues),
                )}
                <input
                  type="text"
                  value={ccInput}
                  onChange={(e) => setCcInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (() => {
                      e.preventDefault();
                      const parsed = parseChips(ccInput);
                      if (parsed.length) {
                        setCcValues((prev) =>
                          Array.from(new Set([...prev, ...parsed])),
                        );
                        setCcInput("");
                      }
                    })()
                  }
                  onBlur={() => {
                    const parsed = parseChips(ccInput);
                    if (parsed.length) {
                      setCcValues((prev) =>
                        Array.from(new Set([...prev, ...parsed])),
                      );
                      setCcInput("");
                    }
                  }}
                  placeholder="Add CC email and press Enter"
                />
              </div>
            </div>
            <div className="em-field-row">
              <label>BCC (Optional)</label>
              <div className="em-input-chip-box em-chip-input-group">
                {renderChips(bccValues, (item) =>
                  handleRemoveChip(item, setBccValues),
                )}
                <input
                  type="text"
                  value={bccInput}
                  onChange={(e) => setBccInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (() => {
                      e.preventDefault();
                      const parsed = parseChips(bccInput);
                      if (parsed.length) {
                        setBccValues((prev) =>
                          Array.from(new Set([...prev, ...parsed])),
                        );
                        setBccInput("");
                      }
                    })()
                  }
                  onBlur={() => {
                    const parsed = parseChips(bccInput);
                    if (parsed.length) {
                      setBccValues((prev) =>
                        Array.from(new Set([...prev, ...parsed])),
                      );
                      setBccInput("");
                    }
                  }}
                  placeholder="Add BCC email and press Enter"
                />
              </div>
            </div>
          </section>

          {/* ── 5. Schedule ── */}
          <section className="em-section">
            <div className="em-step-number">5</div>
            <div className="em-section-header">
              <h2>Schedule</h2>
            </div>
            <div className="em-field-row em-field-grid">
              <div>
                <label>Frequency</label>
                <select
                  value={frequency}
                  onChange={(event) => setFrequency(event.target.value)}
                >
                  {FREQUENCY_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              {["Weekly", "Fortnightly"].includes(frequency) && (
                <div className="em-weekday-select">
                  <label>
                    {frequency === "Fortnightly"
                      ? "Send On (Every 2 Weeks)"
                      : "Send On"}
                  </label>
                  <div className="em-weekday-grid">
                    {WEEK_DAYS.map((day) => (
                      <label key={day} className="em-weekday-option">
                        <input
                          type="checkbox"
                          checked={repeatOn.includes(day)}
                          onChange={() =>
                            setRepeatOn((current) =>
                              current.includes(day)
                                ? current.filter(
                                    (selectedDay) => selectedDay !== day,
                                  )
                                : [...current, day],
                            )
                          }
                        />
                        <span>{day}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {["Monthly", "Quarterly"].includes(frequency) && (
                <div>
                  <label>
                    {frequency === "Quarterly"
                      ? "Day of Quarter Start Month"
                      : "Day of Month"}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={monthlyDay}
                    onChange={(event) =>
                      setMonthlyDay(Number(event.target.value))
                    }
                  />
                </div>
              )}
              <div>
                <label>Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
            </div>
            <div className="em-field-row em-field-grid">
              <div>
                <label>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label>End</label>
                <select
                  value={noEndDate ? "no_end" : "after_occurrences"}
                  onChange={(e) => setNoEndDate(e.target.value === "no_end")}
                >
                  <option value="no_end">No End Date</option>
                  <option value="after_occurrences">End After</option>
                </select>
                {!noEndDate && (
                  <div className="em-end-after">
                    <input
                      type="number"
                      min="1"
                      value={endAfterOccurrences}
                      onChange={(e) =>
                        setEndAfterOccurrences(Number(e.target.value))
                      }
                    />
                    <span>occurrences</span>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* ── Preview Panel ── */}
        <aside className="em-preview-panel">
          <div className="em-preview-header">
            <div>
              <p className="em-status-pill">
                {sendingEnabled ? "Active" : "Sending stopped"}
              </p>
              <p className="em-preview-title">Email Preview</p>
              <p className="em-preview-subtitle">
                Preview as {userEmail || "signed-in user"}
              </p>
            </div>
          </div>

          <div className="em-preview-card">
            <div className="em-preview-subject">Subject: {previewSubject}</div>
            <div className="em-preview-body">
              <div className="em-preview-brand">
                <span>PulseWork</span>
                <small>Smart Reports, Better Decisions</small>
              </div>
              <p>Dear {user?.name || "colleague"},</p>
              <p>
                Please find attached the {categoryLabel} Report for{" "}
                {formatDateLabel(reportStartDate)} to{" "}
                {formatDateLabel(reportEndDate)}.
              </p>
              <div className="em-preview-summary">
                <div className="em-preview-fields-header">
                  <strong>Report Data</strong>
                  <span>{previewTotalRows} rows</span>
                </div>
                {previewLoading ? (
                  <p>Loading report data...</p>
                ) : previewError ? (
                  <p role="alert">{previewError}</p>
                ) : previewGroups.length ? (
                  <div className="em-preview-report-groups">
                    {previewGroups.map((group) => (
                      <section
                        className="em-preview-report-group"
                        key={group.key}
                      >
                        <div className="em-preview-fields-header">
                          <strong>{group.label}</strong>
                          <span>{group.rows.length} preview rows</span>
                        </div>
                        {group.rows.length ? (
                          <div className="em-preview-table-wrap">
                            <table className="em-preview-table">
                              <thead>
                                <tr>
                                  {group.fields.map((field) => (
                                    <th key={field.key}>{field.label}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {group.rows.slice(0, 5).map((row, rowIndex) => (
                                  <tr
                                    key={
                                      row.id ??
                                      row.employee_id ??
                                      `${group.key}-${rowIndex}`
                                    }
                                  >
                                    {group.fields.map((field) => {
                                      const value = row[field.key];
                                      return (
                                        <td key={field.key}>
                                          {value && typeof value === "object"
                                            ? JSON.stringify(value)
                                            : String(value ?? "-")}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p>
                            No data rows for this report type in the selected
                            period.
                          </p>
                        )}
                      </section>
                    ))}
                  </div>
                ) : (
                  <p>No report rows match the current selection.</p>
                )}
              </div>
              <div className="em-preview-fields">
                <div className="em-preview-fields-header">
                  <strong>{categoryLabel} Fields</strong>
                  <span>{selectedFieldDetails.length} selected</span>
                </div>
                <div className="em-preview-field-list">
                  {selectedFieldDetails.map((field) => (
                    <span key={field.key} className="em-preview-field-chip">
                      {field.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="em-preview-footer">
                <p>{emailBody}</p>
                <p>
                  Report Period: {formatDateLabel(reportStartDate)} -{" "}
                  {formatDateLabel(reportEndDate)}
                </p>
                <p>Regards,</p>
                <p>WorkPulse System</p>
              </div>
            </div>
          </div>

          <div className="em-preview-attachment">
            <div>
              <strong>
                {categoryLabel.replace(/\s+/g, "_")}_Report.
                {attachmentFormat === "pdf" ? "pdf" : "xlsx"}
              </strong>
              <span>{previewTotalRows} report rows</span>
            </div>
            <div className="em-export-actions">
              <button
                type="button"
                onClick={handleDownload}
                disabled={previewLoading || !reportFieldKeys.length || saving}
              >
                Excel
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={
                  previewLoading ||
                  downloadingPdf ||
                  !reportFieldKeys.length ||
                  reportFieldKeys.length +
                    (selectedReportType === "custom_all" ? 1 : 0) >
                    13
                }
              >
                {downloadingPdf ? "Preparing PDF..." : "PDF"}
              </button>
            </div>
          </div>
          {reportFieldKeys.length +
            (selectedReportType === "custom_all" ? 1 : 0) >
            13 && (
            <p className="em-pdf-limit-note">
              PDF export is limited to 13 columns; remove fields to enable it.
            </p>
          )}

          <div className="em-preview-summary-card">
            <h3>Configuration Summary</h3>
            <div className="em-summary-row">
              <span>Report Type</span>
              <strong>
                {ALL_REPORT_TYPES.find(
                  (item) =>
                    item.id === selectedReportType ||
                    item.value === selectedReportType,
                )?.label || "Custom Report"}
              </strong>
            </div>
            <div className="em-summary-row">
              <span>Category</span>
              <strong>{categoryLabel}</strong>
            </div>
            <div className="em-summary-row">
              <span>Fields</span>
              <strong>{selectedFieldDetails.length} selected</strong>
            </div>
            <div className="em-summary-row">
              <span>Send To</span>
              <strong>
                {sendToType === "All Employees"
                  ? "All active employees"
                  : sendToType === "Projects"
                    ? `${selectedProjects.length} project${selectedProjects.length === 1 ? "" : "s"}`
                    : sendToType === "Groups"
                      ? `${selectedGroupIds.length} group${selectedGroupIds.length === 1 ? "" : "s"}`
                      : `${sendToValues.length} recipient${sendToValues.length === 1 ? "" : "s"}`}
              </strong>
            </div>
            <div className="em-summary-row">
              <span>CC</span>
              <strong>
                {ccValues.length} Email{ccValues.length === 1 ? "" : "s"}
              </strong>
            </div>
            <div className="em-summary-row">
              <span>Frequency</span>
              <strong>
                {frequency}
                {["Weekly", "Fortnightly"].includes(frequency)
                  ? ` on ${repeatOn.join(", ") || "no days selected"}`
                  : ["Monthly", "Quarterly"].includes(frequency)
                    ? ` on day ${monthlyDay}`
                    : ""}{" "}
                at {time}
              </strong>
            </div>
            <div className="em-summary-row">
              <span>Start Date</span>
              <strong>{formatDateLabel(startDate)}</strong>
            </div>
            <div className="em-summary-row">
              <span>End Date</span>
              <strong>
                {noEndDate
                  ? "No End Date"
                  : `After ${endAfterOccurrences} occurrences`}
              </strong>
            </div>
            <div className="em-summary-row">
              <span>Status</span>
              <strong>{sendingEnabled ? "Active" : "Sending stopped"}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function EmailManagement({ view }) {
  if (view === "delivered" || view === "failed") {
    return <EmailManagementLogs view={view} />;
  }
  return <EmailManagementConfiguration />;
}
