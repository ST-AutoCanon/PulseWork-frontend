"use client";

import React, { useEffect, useMemo, useState } from "react";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
const webmailUrl = process.env.NEXT_PUBLIC_MAILCOW_WEB_URL;

export default function MailWebmail() {
  const [status, setStatus] = useState("checking");
  const [frameFailed, setFrameFailed] = useState(false);
  const [frameLoading, setFrameLoading] = useState(true);
  const mailboxUrl = useMemo(() => {
    if (!webmailUrl) return null;
    try {
      const url = new URL(webmailUrl);
      if (url.protocol !== "https:" || url.username || url.password)
        return null;
      return `${url.origin}${url.pathname.replace(/\/$/, "")}/?iam_sso=1`;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    if (!backendUrl) {
      setStatus("unavailable");
      clearTimeout(timeoutId);
      return () => {
        active = false;
        controller.abort();
      };
    }
    fetch(`${backendUrl}/mail/access`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          if (result?.code === "mailbox_verification_required") throw new Error("verification-required");
          throw new Error(response.status === 403 ? "denied" : "unavailable");
        }
        if (result?.data?.enabled !== true) throw new Error("denied");
        if (active) {
          setStatus(
            result?.data?.oidcReady === true ? "ready" : "sso-unavailable",
          );
        }
      })
      .catch((error) => {
        if (active) {
          setStatus(error.message === "denied" || error.message === "verification-required" ? error.message : "unavailable");
        }
      })
      .finally(() => {
        clearTimeout(timeoutId);
      });
    return () => {
      active = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const box = {
    minHeight: "min(85vh, 760px)",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    color: "#1f2937",
  };
  const message = (title, body) => (
    <div
      role="status"
      style={{
        ...box,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
      }}
    >
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );

  if (status === "checking")
    return message("Opening PulseWork Mail…", "Verifying your mailbox access.");
  if (status === "denied")
    return message(
      "Mail access unavailable",
      "Your PulseWork account is not enabled for a mailbox. Contact your organisation administrator.",
    );
  if (status === "verification-required")
    return message(
      "Mailbox verification required",
      "The mailbox is linked to your PulseWork account, but its verification status is incomplete. Contact your organisation administrator to complete the approved mailbox verification process.",
    );
  if (status === "sso-unavailable")
    return message(
      "Mail SSO is not configured",
      "PulseWork Mail access is enabled, but the Mailcow OIDC provider is not ready in this environment. Contact your system administrator.",
    );
  if (status !== "ready" || !mailboxUrl)
    return message(
      "Webmail is not configured",
      "The Mail service is not available in this environment.",
    );
  if (frameFailed)
    return message(
      "Webmail could not be displayed",
      "Mailcow could not be loaded inside PulseWork. Check the Mailcow iframe policy and local HTTPS setup.",
    );

  return (
    <section style={box} aria-label="PulseWork Mail">
      {frameLoading && (
        <div role="status" style={{ padding: 12 }}>
          Connecting securely to your mailbox…
        </div>
      )}
      <iframe
        title="Mailcow SOGo webmail"
        src={mailboxUrl}
        onLoad={() => setFrameLoading(false)}
        onError={() => setFrameFailed(true)}
        style={{
          border: "1px solid #dbe2ea",
          borderRadius: 6,
          width: "100%",
          flex: 1,
          minHeight: "min(68vh, 700px)",
        }}
      />
    </section>
  );
}
