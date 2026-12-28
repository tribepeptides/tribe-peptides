import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { signIpn, safeEqual, paymentStatusFor } from "@/lib/nowpayments";

const ipnSchema = z.object({
  payment_id: z.union([z.string(), z.number()]).transform(String),
  invoice_id: z.union([z.string(), z.number()]).nullish(),
  payment_status: z.string().max(40),
  order_id: z.string().regex(/^\d{1,12}$/),
  price_amount: z.number(),
  price_currency: z.string(),
  pay_currency: z.string().max(20).optional(),
}).passthrough();

export const Route = createFileRoute("/api/public/nowpayments-ipn")({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env["NOWPAYMENTS_IPN_SECRET"];
    if (!secret) return new Response("Not configured", { status: 503 });
    const raw = await request.text();
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return new Response("Bad body", { status: 400 }); }
    const sig = request.headers.get("x-nowpayments-sig") ?? "";
    if (!safeEqual(sig.toLowerCase(), await signIpn(body, secret))) return new Response("Invalid signature", { status: 401 });
    // From here on the notice is authentically from NOWPayments: always answer
    // 200 so NOWPayments stops retrying, and log anything we could not apply.
    try {
      const parsed = ipnSchema.safeParse(body);
      if (!parsed.success) {
        console.error("nowpayments-ipn: signed payload failed validation", parsed.error.issues);
        return new Response("ok");
      }
      const ipn = parsed.data;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const order = await supabaseAdmin.from("orders").select("id, total_cents, crypto_invoice_id, payment_status").eq("order_number", Number(ipn.order_id)).maybeSingle();
      if (order.error || !order.data) {
        console.error("nowpayments-ipn: no matching order for", ipn.order_id, order.error?.message ?? "not found");
        return new Response("ok");
      }
      let status = paymentStatusFor(ipn.payment_status);
      // Never mark paid unless the invoiced USD amount matches the stored order total.
      if (status === "paid" && (ipn.price_currency.toLowerCase() !== "usd" || Math.round(ipn.price_amount * 100) !== order.data.total_cents)) status = "unpaid";
      if (order.data.payment_status === "paid" && status === "unpaid") status = "paid";
      const updated = await supabaseAdmin.from("orders").update({ payment_status: status, crypto_payment_id: ipn.payment_id, crypto_payment_status: ipn.payment_status, crypto_pay_currency: ipn.pay_currency ?? "" }).eq("id", order.data.id);
      if (updated.error) console.error("nowpayments-ipn: order update failed for", ipn.order_id, updated.error.message);
    } catch (err) {
      console.error("nowpayments-ipn: handler error", err);
    }
    return new Response("ok");
  } } },
});
