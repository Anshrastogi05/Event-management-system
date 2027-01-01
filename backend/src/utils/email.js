import { env } from "../config/env.js";

const configuredTimeoutMs = Number(process.env.EMAIL_DELIVERY_TIMEOUT_MS);
const emailDeliveryTimeoutMs =
  Number.isFinite(configuredTimeoutMs) && configuredTimeoutMs > 0
    ? configuredTimeoutMs
    : 10000;

function getMissingEmailEnvVars() {
  const missing = [];

  if (!String(env.brevoApiKey || "").trim()) {
    missing.push("BREVO_API_KEY");
  }

  if (!String(env.emailFrom || "").trim()) {
    missing.push("EMAIL_FROM");
  }

  return missing;
}

export function hasBrevoConfiguration() {
  return getMissingEmailEnvVars().length === 0;
}

function parseSender(value) {
  const trimmedValue = String(value || "").trim();
  const angleMatch = trimmedValue.match(/^(.*)<([^<>]+)>$/);
  const email = (angleMatch ? angleMatch[2] : trimmedValue).trim();
  const name = angleMatch?.[1]?.trim().replace(/^"|"$/g, "");

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("EMAIL_FROM must contain a valid sender email address");
  }

  return name ? { email, name } : { email };
}

function normalizeRecipient(to) {
  const email = typeof to === "string" ? to.trim() : String(to?.email || "").trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid recipient email address is required");
  }

  const name = typeof to === "object" ? String(to.name || "").trim() : "";
  return name ? { email, name } : { email };
}

export async function sendEmail({ to, subject, html, text }) {
  const missing = getMissingEmailEnvVars();
  if (missing.length) {
    throw new Error(`Missing Brevo configuration: ${missing.join(", ")}`);
  }

  const trimmedSubject = String(subject || "").trim();
  if (!trimmedSubject) {
    throw new Error("Email subject is required");
  }
  if (!html && !text) {
    throw new Error("Email content is required");
  }

  const payload = {
    sender: parseSender(env.emailFrom),
    to: [normalizeRecipient(to)],
    subject: trimmedSubject,
  };
  if (html) payload.htmlContent = html;
  if (text) payload.textContent = text;

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": String(env.brevoApiKey).trim(),
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(emailDeliveryTimeoutMs),
  });

  const responseText = await response.text();
  let responseData = {};
  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { message: responseText };
    }
  }

  if (!response.ok) {
    const details =
      responseData.message || responseData.code || `HTTP ${response.status}`;
    throw new Error(`Brevo email request failed: ${details}`);
  }

  if (!responseData.messageId) {
    throw new Error("Brevo accepted the request without returning a message ID");
  }

  console.log("Brevo accepted email:", responseData.messageId);
  return responseData;
}
