import { createHmac } from "node:crypto";

const DEFAULT_OWNER_EMAILS = "levi@mytribepeptides.com,tribepeptides@gmail.com";
const ALERT_TIMEOUT_MS = 7000;

export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = (process.env.OWNER_EMAILS?.trim() || DEFAULT_OWNER_EMAILS)
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

export function signOrderAlert(secret: string, body: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const v1 = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${v1}`;
}

export function orderAlertHeaders(secret: string, body: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${secret}`,
    "X-Tribe-Signature": signOrderAlert(secret, body),
  };
}

export async function postSignedOrderAlert(payload: unknown): Promise<void> {
  const url = process.env.ORDER_ALERT_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.ORDER_ALERT_WEBHOOK_SECRET?.trim() ?? "";
  if (!url || !secret) {
    throw new Error("Order alert webhook is not configured.");
  }
  const body = JSON.stringify(payload);
  const response = await fetch(url, {
    method: "POST",
    headers: orderAlertHeaders(secret, body),
    body,
    signal: AbortSignal.timeout(ALERT_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Order alert webhook returned ${response.status}.`);
  }
}

export function orderAlertConfigured(): boolean {
  return Boolean(process.env.ORDER_ALERT_WEBHOOK_URL?.trim() && process.env.ORDER_ALERT_WEBHOOK_SECRET?.trim());
}
