import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requestSchema, requireOrderingOpen } from "@/lib/checkout-rules";
import { compounds } from "@/lib/compounds";
import { checkoutOrderTotals } from "@/lib/discounts";
import { priceCents } from "@/lib/prices";
import { publicHttpsOrigin, safeCaravelCheckoutUrl, usdAmount } from "@/lib/caravel-origin";

export const startCaravelCheckout = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => requestSchema.parse(input))
  .handler(async ({ data }) => {
    requireOrderingOpen();
    const totals = checkoutOrderTotals(data.items, data.couponCode);
    const totalCents = totals.totalCents;
    if (totalCents < 100) throw new Error("Orders must total at least $1.00.");
    const items = data.items.map((item) => {
      const compound = compounds.find((entry) => entry.slug === item.slug);
      const unitCents = priceCents[item.slug];
      if (!compound || !unitCents) throw new Error("A requested compound is no longer in the catalog.");
      return { name: compound.name, slug: item.slug, quantity: item.quantity, unitCents };
    });

    const { findOrderByRequestKey, insertOrder, saveCheckoutOnOrder } = await import("@/lib/orders.server");
    const { caravelTestMode, createCaravelCheckout, merchantForSite } = await import("@/lib/caravel.server");
    const origin = publicHttpsOrigin(getRequest());
    const test = caravelTestMode();

    let order = await findOrderByRequestKey(data.requestKey);
    if (order?.caravel_checkout_url && order.status === "awaiting_payment") {
      return { orderId: order.id, checkoutUrl: safeCaravelCheckoutUrl(order.caravel_checkout_url) };
    }
    if (!order) {
      order = await insertOrder({
        id: crypto.randomUUID(),
        requestKey: data.requestKey,
        name: data.name,
        email: data.email,
        address: data.address,
        note: data.note,
        items,
        totalCents,
        couponCode: totals.appliedCouponCode,
        discountCents: totals.appliedDiscountCents,
        discountLabel: totals.appliedDiscountLabel,
        test,
      });
    }

    const merchant = await merchantForSite(origin);
    const checkout = await createCaravelCheckout(merchant, {
      order_id: order.id,
      amount: usdAmount(order.total_cents),
      currency: "USD",
      customer_email: order.customer_email,
      return_url: `${origin}/checkout/return?order=${order.id}`,
      cancel_url: `${origin}/cart`,
      callback_url: `${origin}/api/webhooks/caravel`,
      ...(test ? { test: true } : {}),
    });
    if (!checkout.id || !checkout.checkout_url) {
      throw new Error("Your order was saved, but the payment page could not open. Please contact us.");
    }
    const checkoutUrl = safeCaravelCheckoutUrl(checkout.checkout_url);
    await saveCheckoutOnOrder(order.id, {
      id: checkout.id,
      url: checkoutUrl,
      merchantId: merchant.merchantId,
      test: checkout.test === true || test,
    });
    return { orderId: order.id, checkoutUrl };
  });

export const getCheckoutReturnStatus = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { applyCheckoutStatus, findOrderById } = await import("@/lib/orders.server");
    const { getCaravelCheckout, merchantById } = await import("@/lib/caravel.server");
    const order = await findOrderById(data.orderId);
    if (!order) return { found: false as const };

    if (order.caravel_checkout_id && order.caravel_merchant_id) {
      const merchant = await merchantById(order.caravel_merchant_id);
      if (merchant) {
        try {
          const checkout = await getCaravelCheckout(merchant, order.caravel_checkout_id);
          if (checkout.order_id && checkout.order_id !== order.id && !checkout.order_id.startsWith(order.id)) {
            throw new Error("Checkout does not match this order.");
          }
          if (checkout.status) {
            await applyCheckoutStatus(order, checkout.status, {
              test: checkout.test === true || order.test,
              txHash: checkout.payout?.tx_hash ?? null,
              amount: checkout.amount ?? null,
            });
          }
        } catch (error) {
          console.error("checkout return verification failed", error instanceof Error ? error.message : "unknown");
        }
      }
    }

    const fresh = (await findOrderById(data.orderId)) ?? order;
    return {
      found: true as const,
      orderId: fresh.id,
      status: fresh.status,
      totalCents: fresh.total_cents,
      test: fresh.test,
      payoutTxHash: fresh.payout_tx_hash,
      items: fresh.items.map((item) => ({ name: item.name, quantity: item.quantity })),
    };
  });
