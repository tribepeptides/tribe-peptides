import { createFileRoute } from "@tanstack/react-router";
import { signCaravel, signaturesMatch, timestampFresh } from "@/lib/caravel-sign";

const CALLBACK_PATH = "/api/webhooks/caravel";

type WebhookEvent = {
  id?: string;
  type?: string;
  test?: boolean;
  data?: {
    id?: string;
    status?: string;
    amount?: string;
    test?: boolean;
    payout?: { tx_hash?: string };
  };
};

export const Route = createFileRoute("/api/webhooks/caravel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();
        const timestamp = request.headers.get("caravel-timestamp") ?? "";
        const signature = request.headers.get("caravel-signature") ?? "";
        const merchantId = request.headers.get("caravel-merchant") ?? "";
        if (!merchantId || !timestampFresh(timestamp) || !signature) {
          return new Response("Unauthorized", { status: 401 });
        }

        const { secretForMerchantId } = await import("@/lib/caravel.server");
        const secret = await secretForMerchantId(merchantId);
        if (!secret) return new Response("Unauthorized", { status: 401 });

        const url = new URL(request.url);
        const paths = new Set([`${url.pathname}${url.search}`, CALLBACK_PATH, `${CALLBACK_PATH}${url.search}`]);
        const valid = [...paths].some((path) =>
          signaturesMatch(signCaravel(secret, timestamp, "POST", path, rawBody), signature),
        );
        if (!valid) return new Response("Unauthorized", { status: 401 });

        let event: WebhookEvent;
        try {
          event = JSON.parse(rawBody) as WebhookEvent;
        } catch {
          return new Response("Bad body", { status: 400 });
        }

        if (event.type === "caravel.site_check") return new Response("ok");
        if (!event.id || !event.type) return new Response("ok");

        const { applyCheckoutStatus, findOrderByCheckoutId, rememberWebhookEvent, webhookEventSeen } =
          await import("@/lib/orders.server");
        if (await webhookEventSeen(event.id)) return new Response("ok");

        const checkoutId = event.data?.id;
        if (checkoutId) {
          const order = await findOrderByCheckoutId(checkoutId);
          if (order) {
            const test = event.test === true || event.data?.test === true || order.test;
            if (event.type === "checkout.paid") {
              await applyCheckoutStatus(order, "paid", {
                test,
                txHash: event.data?.payout?.tx_hash ?? null,
                amount: event.data?.amount ?? null,
              });
            } else if (event.type === "checkout.underpaid") {
              await applyCheckoutStatus(order, "underpaid", { test });
            } else if (event.type === "checkout.expired") {
              await applyCheckoutStatus(order, "expired", { test });
            } else if (event.type === "checkout.shortfall") {
              await applyCheckoutStatus(order, "shortfall", {
                test,
                txHash: event.data?.payout?.tx_hash ?? null,
              });
            } else if (event.type === "checkout.review") {
              await applyCheckoutStatus(order, "review", { test });
            }
          }
        }

        await rememberWebhookEvent(event.id, event.type, checkoutId ?? null);
        return new Response("ok");
      },
    },
  },
});
