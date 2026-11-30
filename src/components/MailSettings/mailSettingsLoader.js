const ENDPOINTS = ["domains", "settings", "employees"];

async function loadMailSettingsEndpoints(request) {
  return Promise.allSettled(ENDPOINTS.map((endpoint) => request(endpoint)));
}

function mergeMailSettingsLoad(current, results) {
  const next = {
    domains: current.domains,
    config: current.config,
    employees: current.employees,
    errors: {},
  };

  results.forEach((result, index) => {
    const endpoint = ENDPOINTS[index];
    if (!result || result.status === "rejected") {
      next.errors[endpoint] =
        result?.reason?.message || "Request failed. Previous data was retained.";
      return;
    }

    if (endpoint === "domains") {
      if (!Array.isArray(result.value)) {
        next.errors.domains = "Invalid domain response. Previous domains were retained.";
      } else {
        next.domains = result.value.filter((domain) => domain?.active === true);
      }
    } else if (endpoint === "settings") {
      if (result.value == null) return;
      if (typeof result.value !== "object" || Array.isArray(result.value)) {
        next.errors.settings = "Invalid settings response. Previous settings were retained.";
        return;
      }
      const settings = result.value;
      next.config = {
        ...current.config,
        mailDomain: settings.mail_domain ?? current.config.mailDomain,
        emailFormat: settings.email_format ?? current.config.emailFormat,
        defaultQuotaMiB:
          settings.default_quota_mib ?? current.config.defaultQuotaMiB,
        mailboxActive:
          settings.mailbox_active == null
            ? current.config.mailboxActive
            : !!settings.mailbox_active,
        autoProvisionEnabled:
          settings.auto_provision_enabled == null
            ? current.config.autoProvisionEnabled
            : !!settings.auto_provision_enabled,
        lastConnectionTestAt:
          settings.last_successful_connection_test_at ??
          current.config.lastConnectionTestAt,
        lastConnectionTestStatus:
          settings.last_connection_test_status ??
          current.config.lastConnectionTestStatus,
      };
    } else if (endpoint === "employees") {
      if (!Array.isArray(result.value)) {
        next.errors.employees = "Invalid employee response. Previous employees were retained.";
      } else {
        next.employees = result.value;
      }
    }
  });

  return next;
}

module.exports = { loadMailSettingsEndpoints, mergeMailSettingsLoad };
