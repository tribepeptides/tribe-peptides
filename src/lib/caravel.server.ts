import { signCaravel } from "@/lib/caravel-sign";
import { sql } from "@/lib/db.server";

const API = "https://api.caravelpay.app";
const MERCHANT_EMAIL = "tribepeptides@gmail.com";
const DEFAULT_PAYOUT = "0xc08f9A3a425732666153bD857e2a8164bfb5b933";

export type CaravelMerchant = {
  merchantId: string;
  secret: string;
};

type ConnectResponse = {
  merchant_id?: string;
  secret?: string;
  error?: { code?: string; message?: string };
};

type CheckoutResponse = {
  id?: string;
  checkout_url?: string;
  status?: string;
  amount?: string;
  currency?: string;
  order_id?: string;
  test?: boolean;
  payout?: { tx_hash?: string; amount?: string; asset?: string };
  error?: { code?: string; message?: string };
};

export function payoutAddress(): string {
  const value = (process.env.CARAVEL_PAYOUT_ADDRESS || DEFAULT_PAYOUT).trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(value)) {
    throw new Error("The payout wallet is not configured.");
  }
  return value;
}

export function caravelTestMode(): boolean {
  return process.env.CARAVEL_TEST_MODE === "true";
}

function envMerchant(): CaravelMerchant | null {
  const merchantId = process.env.CARAVEL_MERCHANT?.trim() ?? "";
  const secret = process.env.CARAVEL_SECRET?.trim() ?? "";
  if (merchantId && secret) return { merchantId, secret };
  return null;
}

const inflight = new Map<string, Promise<CaravelMerchant>>();

export async function merchantForSite(siteUrl: string): Promise<CaravelMerchant> {
  const payout = payoutAddress();
  const override = envMerchant();
  if (override) {
    await persistMerchant(siteUrl, payout, override);
    return override;
  }
  const key = `${siteUrl}\n${payout}`;
  const pending = inflight.get(key);
  if (pending) return pending;
  const work = loadOrConnect(siteUrl, payout).finally(() => inflight.delete(key));
  inflight.set(key, work);
  return work;
}

export async function secretForMerchantId(merchantId: string): Promise<string | null> {
  const override = envMerchant();
  if (override && override.merchantId === merchantId) return override.secret;
  const rows = await sql<{ secret: string }>(
    "select secret from caravel_merchants where merchant_id = $1",
    [merchantId],
  );
  return rows[0]?.secret ?? null;
}

export async function merchantById(merchantId: string): Promise<CaravelMerchant | null> {
  const secret = await secretForMerchantId(merchantId);
  if (!secret) return null;
  return { merchantId, secret };
}

async function loadOrConnect(siteUrl: string, payout: string): Promise<CaravelMerchant> {
  const existing = await readMerchant(siteUrl, payout);
  if (existing) return existing;
  const connected = await connectMerchant(siteUrl, payout);
  await persistMerchant(siteUrl, payout, connected);
  return (await readMerchant(siteUrl, payout)) ?? connected;
}

async function readMerchant(siteUrl: string, payout: string): Promise<CaravelMerchant | null> {
  const rows = await sql<{ merchant_id: string; secret: string }>(
    "select merchant_id, secret from caravel_merchants where site_url = $1 and payout_address = $2",
    [siteUrl, payout],
  );
  const row = rows[0];
  if (!row) return null;
  return { merchantId: row.merchant_id, secret: row.secret };
}

async function persistMerchant(siteUrl: string, payout: string, merchant: CaravelMerchant): Promise<void> {
  await sql(
    `insert into caravel_merchants (site_url, payout_address, merchant_id, secret)
     values ($1, $2, $3, $4)
     on conflict (site_url, payout_address) do nothing`,
    [siteUrl, payout, merchant.merchantId, merchant.secret],
  );
}

async function connectMerchant(siteUrl: string, payout: string): Promise<CaravelMerchant> {
  const res = await fetch(`${API}/v1/connect`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      site_url: siteUrl,
      payout_address: payout,
      email: MERCHANT_EMAIL,
      platform: "api",
    }),
  });
  const data = (await res.json().catch(() => ({}))) as ConnectResponse;
  if (!res.ok || !data.merchant_id || !data.secret) {
    console.error("caravel connect failed", res.status, data.error?.code ?? "unknown");
    throw new Error("Payments could not be connected for this site. Please try again.");
  }
  return { merchantId: data.merchant_id, secret: data.secret };
}

export async function caravelRequest<T>(
  merchant: CaravelMerchant,
  method: "GET" | "POST",
  path: string,
  payload?: unknown,
): Promise<T> {
  const body = payload === undefined ? "" : JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = signCaravel(merchant.secret, timestamp, method, path, body);
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "Caravel-Merchant": merchant.merchantId,
      "Caravel-Timestamp": timestamp,
      "Caravel-Signature": signature,
    },
    body: body || undefined,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { code?: string; message?: string } };
  if (!res.ok) {
    console.error("caravel request failed", method, path, res.status, data.error?.code ?? "unknown");
    throw new Error("The payment service could not complete this request. Please try again.");
  }
  return data;
}

export async function createCaravelCheckout(
  merchant: CaravelMerchant,
  payload: Record<string, unknown>,
): Promise<CheckoutResponse> {
  return caravelRequest<CheckoutResponse>(merchant, "POST", "/v1/checkouts", payload);
}

export async function getCaravelCheckout(merchant: CaravelMerchant, checkoutId: string): Promise<CheckoutResponse> {
  if (!/^chk_[A-Za-z0-9_]+$/.test(checkoutId)) {
    throw new Error("Unknown checkout.");
  }
  return caravelRequest<CheckoutResponse>(merchant, "GET", `/v1/checkouts/${checkoutId}`);
}
