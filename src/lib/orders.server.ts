import { sql } from "@/lib/db.server";
import { orderAlertConfigured, postSignedOrderAlert } from "@/lib/order-alerts.server";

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
  coupon_code: string | null;
  discount_cents: number;
  discount_label: string | null;
  currency: string;
  status: string;
  fulfillment_status: string;
  tracking_number: string;
  owner_note: string;
  caravel_checkout_id: string | null;
  caravel_checkout_url: string | null;
  caravel_merchant_id: string | null;
  payout_tx_hash: string | null;
  test: boolean;
  created_at: string;
  alert_sent_at: string | null;
};

const ORDER_COLUMNS = `id, request_key, customer_name, customer_email, shipping_address, customer_note,
  items, total_cents, coupon_code, discount_cents, discount_label, currency, status, fulfillment_status, tracking_number, owner_note,
  caravel_checkout_id, caravel_checkout_url, caravel_merchant_id, payout_tx_hash, test,
  created_at, alert_sent_at`;

const ORDER_COLUMN_SQL = [
  "alter table orders add column if not exists fulfillment_status text not null default 'new'",
  "alter table orders add column if not exists tracking_number text not null default ''",
  "alter table orders add column if not exists owner_note text not null default ''",
  "alter table orders add column if not exists alert_sent_at timestamptz",
  "alter table orders add column if not exists coupon_code text",
  "alter table orders add column if not exists discount_cents integer not null default 0",
  "alter table orders add column if not exists discount_label text",
];

const ALERT_STATUSES = new Set(["paid", "test_paid", "review", "underpaid", "shortfall"]);

let columnsReady: Promise<void> | undefined;

export function ensureOrdersColumns(): Promise<void> {
  columnsReady ??= (async () => {
    for (const statement of ORDER_COLUMN_SQL) {
      await sql(statement);
    }
  })().catch((error: unknown) => {
    columnsReady = undefined;
    throw error;
  });
  return columnsReady;
}

function asItems(value: unknown): OrderItem[] {
  if (typeof value === "string") return JSON.parse(value) as OrderItem[];
  return Array.isArray(value) ? (value as OrderItem[]) : [];
}

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return value ? String(value) : "";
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
    coupon_code: row.coupon_code ? String(row.coupon_code) : null,
    discount_cents: Number(row.discount_cents ?? 0),
    discount_label: row.discount_label ? String(row.discount_label) : null,
    currency: String(row.currency),
    status: String(row.status),
    fulfillment_status: String(row.fulfillment_status ?? "new"),
    tracking_number: String(row.tracking_number ?? ""),
    owner_note: String(row.owner_note ?? ""),
    caravel_checkout_id: row.caravel_checkout_id ? String(row.caravel_checkout_id) : null,
    caravel_checkout_url: row.caravel_checkout_url ? String(row.caravel_checkout_url) : null,
    caravel_merchant_id: row.caravel_merchant_id ? String(row.caravel_merchant_id) : null,
    payout_tx_hash: row.payout_tx_hash ? String(row.payout_tx_hash) : null,
    test: row.test === true || row.test === "t" || row.test === "true",
    created_at: asIso(row.created_at),
    alert_sent_at: row.alert_sent_at ? asIso(row.alert_sent_at) : null,
  };
}

export async function findOrderByRequestKey(requestKey: string): Promise<OrderRecord | null> {
  await ensureOrdersColumns();
  const rows = await sql<Record<string, unknown>>(
    `select ${ORDER_COLUMNS} from orders where request_key = $1`,
    [requestKey],
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function findOrderById(id: string): Promise<OrderRecord | null> {
  await ensureOrdersColumns();
  const rows = await sql<Record<string, unknown>>(`select ${ORDER_COLUMNS} from orders where id = $1`, [id]);
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function findOrderByCheckoutId(checkoutId: string): Promise<OrderRecord | null> {
  await ensureOrdersColumns();
  const rows = await sql<Record<string, unknown>>(
    `select ${ORDER_COLUMNS} from orders where caravel_checkout_id = $1`,
    [checkoutId],
  );
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function listOrdersNewestFirst(): Promise<OrderRecord[]> {
  await ensureOrdersColumns();
  const rows = await sql<Record<string, unknown>>(
    `select ${ORDER_COLUMNS} from orders order by created_at desc, id desc`,
  );
  return rows.map(mapOrder);
}

export async function updateOwnerOrder(
  id: string,
  changes: { fulfillment_status: string; tracking_number: string; owner_note: string },
): Promise<OrderRecord | null> {
  await ensureOrdersColumns();
  await sql(
    `update orders
     set fulfillment_status = $2,
         tracking_number = $3,
         owner_note = $4,
         updated_at = now()
     where id = $1`,
    [id, changes.fulfillment_status, changes.tracking_number, changes.owner_note],
  );
  return findOrderById(id);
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
  couponCode: string | null;
  discountCents: number;
  discountLabel: string | null;
  test: boolean;
}): Promise<OrderRecord> {
  await ensureOrdersColumns();
  await sql(
    `insert into orders (
      id, request_key, customer_name, customer_email, shipping_address, customer_note,
      items, total_cents, coupon_code, discount_cents, discount_label, currency, status, ruo_acknowledged_at, test
    ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,'USD','awaiting_payment', now(), $12)`,
    [
      order.id,
      order.requestKey,
      order.name,
      order.email,
      order.address,
      order.note,
      JSON.stringify(order.items),
      order.totalCents,
      order.couponCode,
      order.discountCents,
      order.discountLabel,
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

async function claimAndSendOrderAlert(orderId: string, nextStatus: string): Promise<void> {
  if (!orderAlertConfigured()) return;
  const claimed = await sql<Record<string, unknown>>(
    `update orders
     set alert_sent_at = now()
     where id = $1 and alert_sent_at is null
     returning ${ORDER_COLUMNS}`,
    [orderId],
  );
  const order = claimed[0] ? mapOrder(claimed[0]) : null;
  if (!order) return;
  try {
    await postSignedOrderAlert({
      event: `order.${nextStatus}`,
      order: {
        id: order.id,
        status: nextStatus,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        shipping_address: order.shipping_address,
        customer_note: order.customer_note,
        items: order.items,
        total_cents: order.total_cents,
        coupon_code: order.coupon_code,
        discount_cents: order.discount_cents,
        discount_label: order.discount_label,
        currency: order.currency,
        payout_tx_hash: order.payout_tx_hash,
        test: order.test,
        created_at: order.created_at,
      },
    });
  } catch (error) {
    console.error("order alert failed", error instanceof Error ? error.message : "unknown");
    await sql("update orders set alert_sent_at = null where id = $1", [orderId]).catch(() => undefined);
  }
}

export async function applyCheckoutStatus(
  order: OrderRecord,
  status: string,
  options: { test: boolean; txHash?: string | null; amount?: string | null },
): Promise<void> {
  await ensureOrdersColumns();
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
  if (ALERT_STATUSES.has(next)) {
    await claimAndSendOrderAlert(order.id, next);
  }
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
