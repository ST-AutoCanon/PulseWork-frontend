const BULK_PROVISIONABLE = new Set([
  "Ready to provision",
  "Failed",
  "Reconciliation required",
]);

function isProvisionable(row) {
  return BULK_PROVISIONABLE.has(row?.status);
}

function matchesMailFilter(row, filter) {
  if (filter === "all") return true;
  if (filter === "ready") return row.status === "Ready to provision";
  if (filter === "mapped") return row.status === "Already mapped" || row.status === "Unlinked (mailbox retained)";
  if (filter === "failed") return row.status === "Failed";
  if (filter === "conflicts") return row.status === "Conflict" || row.status === "Invalid employee";
  if (filter === "reconciliation") return row.status === "Reconciliation required";
  return false;
}

function filterMailEmployees(rows, search, filter) {
  const term = String(search || "").trim().toLowerCase();
  return rows.filter((row) => {
    if (!matchesMailFilter(row, filter)) return false;
    if (!term) return true;
    return [row.name, row.employeeId, row.department, row.hrmsEmail, row.proposedEmail]
      .some((value) => String(value || "").toLowerCase().includes(term));
  });
}

function selectionForRows(rows, selected, shouldSelect) {
  const next = { ...selected };
  rows.filter(isProvisionable).forEach((row) => {
    if (shouldSelect) next[row.employeeId] = true;
    else delete next[row.employeeId];
  });
  return next;
}

module.exports = { isProvisionable, filterMailEmployees, selectionForRows };
