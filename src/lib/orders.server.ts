import { sql } from "@/lib/db.server";

export type OrderItem = { name: string; slug: string; quantity: number; unitCents: number };

export type OrderRecord = {
  id: string;
  request_key: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  customer_note: string;
  items: OrderItem[];
  total_cents: number;
  currency: string;
  status: string;
  caravel_checkout_id: string | null;
  caravel_checkout_url: string | null;
  caravel_merchant_id: string | null;
  payout_tx_hash: string | null;
  test: boolean;
};

const ORDER_COLUMNS = `id, request_key, customer_name, customer_email, shipping_address, customer_note,
  items, total_cents, currency, status, caravel_checkout_id, caravel_checkout_url,
  caravel_merchant_id, payout_tx_hash, test`;

function asItems(value: unknown): OrderItem[] {
  if (typeof value === "string") return JSON.parse(value) as OrderItem[];
  return Array.isArray(value) ? (value as OrderItem[]) : [];
}

function mapOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    request_key: String(row.request_key),
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    shipping_address: String(row.shipping_address),
    customer_note: String(row.customer_note ?? ""),
    items: asItems(row.items),
    total_cents: Number(row.total_cents),
    currency: String(row.currency),
    status: String(row.status),
    caravel_checkout_id: row.caravel_checkout_id ? String(row.caravel_checkout_id) : null,
    caravel_checkout_url: row.caravel_checkout_url ? String(row.caravel_checkout_url) : null,
    caravel_merchant_id: row.caravel_merchant_id ? String(row.caravel_merchant_id) : null,
    payout_tx_hash: row.payout_tx_hash ? String(row.payout_tx_hash) : null,
    test: row.test === true || row.test === "t" || row.test === "true",
  };
}

export async function findOrderByRequestKey(requestKey: string): Promise<OrderRecord | null> {
  const rows = await sql<Record<string, unknown>>(
    `select ${ORDER_COLUMNS} from orders where request_key = $1`,
    [requestKey],
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function findOrderById(id: string): Promise<OrderRecord | null> {
  const rows = await sql<Record<string, unknown>>(`select ${ORDER_COLUMNS} from orders where id = $1`, [id]);
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function findOrderByCheckoutId(checkoutId: string): Promise<OrderRecord | null> {
  const rows = await sql<Record<string, unknown>>(
    `select ${ORDER_COLUMNS} from orders where caravel_checkout_id = $1`,
    [checkoutId],
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function insertOrder(order: {
  id: string;
  requestKey: string;
  name: string;
  email: string;
  address: string;
  note: string;
  items: OrderItem[];
  totalCents: number;
  test: boolean;
}): Promise<OrderRecord> {
  await sql(
    `insert into orders (
      id, request_key, customer_name, customer_email, shipping_address, customer_note,
      items, total_cents, currency, status, ruo_acknowledged_at, test
    ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,'USD','awaiting_payment', now(), $9)`,
    [
      order.id,
      order.requestKey,
      order.name,
      order.email,
      order.address,
      order.note,
      JSON.stringify(order.items),
      order.totalCents,
      order.test,
    ],
  );
  const saved = await findOrderById(order.id);
  if (!saved) throw new Error("Could not save your order. Please try again.");
  return saved;
}

export async function saveCheckoutOnOrder(
  orderId: string,
  checkout: { id: string; url: string; merchantId: string; test: boolean },
): Promise<void> {
  await sql(
    `update orders
     set caravel_checkout_id = $2,
         caravel_checkout_url = $3,
         caravel_merchant_id = $4,
         test = $5,
         updated_at = now()
     where id = $1`,
    [orderId, checkout.id, checkout.url, checkout.merchantId, checkout.test],
  );
}

const TERMINAL_PAID = new Set(["paid", "test_paid"]);

export async function applyCheckoutStatus(
  order: OrderRecord,
  status: string,
  options: { test: boolean; txHash?: string | null; amount?: string | null },
): Promise<void> {
  if (TERMINAL_PAID.has(order.status) && status !== "paid") {
    if (options.txHash && !order.payout_tx_hash) {
      await sql("update orders set payout_tx_hash = $2, updated_at = now() where id = $1", [
        order.id,
        options.txHash,
      ]);
    }
    return;
  }
  let next = status;
  if (status === "paid") {
    if (options.amount && options.amount !== (order.total_cents / 100).toFixed(2)) {
      next = "review";
    } else {
      next = options.test || order.test ? "test_paid" : "paid";
    }
  }
  await sql(
    `update orders
     set status = $2,
         payout_tx_hash = coalesce($3, payout_tx_hash),
         test = test or $4,
         updated_at = now()
     where id = $1`,
    [order.id, next, options.txHash ?? null, options.test || order.test],
  );
}

export async function webhookEventSeen(eventId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("select id from caravel_webhook_events where id = $1", [eventId]);
  return rows.length > 0;
}

export async function rememberWebhookEvent(eventId: string, eventType: string, checkoutId: string | null): Promise<void> {
  await sql(
    `insert into caravel_webhook_events (id, event_type, checkout_id)
     values ($1, $2, $3)
     on conflict (id) do nothing`,
    [eventId, eventType, checkoutId],
  );
}
