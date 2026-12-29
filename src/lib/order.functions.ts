import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

const fulfillmentStatuses = ["new", "processing", "shipped", "delivered", "canceled"] as const;

const reviewSchema = z.object({
  id: z.string().uuid(),
  fulfillment_status: z.enum(fulfillmentStatuses),
  tracking_number: z.string().trim().max(200),
  owner_note: z.string().trim().max(2000),
});

async function currentOwner() {
  const { getSessionUser } = await import("@/lib/auth.server");
  const { isOwnerEmail } = await import("@/lib/order-alerts.server");
  const user = await getSessionUser(getRequest());
  return user && isOwnerEmail(user.email) ? user : null;
}

export const listOwnerOrders = createServerFn({ method: "GET" }).handler(async () => {
  const owner = await currentOwner();
  if (!owner) return { allowed: false as const, orders: [] };
  const { listOrdersNewestFirst } = await import("@/lib/orders.server");
  return { allowed: true as const, orders: await listOrdersNewestFirst() };
});

export const reviewOwnerOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ data }) => {
    const owner = await currentOwner();
    if (!owner) throw new Error("Owner access required.");
    const { updateOwnerOrder } = await import("@/lib/orders.server");
    const saved = await updateOwnerOrder(data.id, {
      fulfillment_status: data.fulfillment_status,
      tracking_number: data.tracking_number,
      owner_note: data.owner_note,
    });
    if (!saved) throw new Error("Could not save the order review. Please try again.");
    return { id: saved.id };
  });

export const sendTestOrderAlert = createServerFn({ method: "POST" }).handler(async () => {
  const owner = await currentOwner();
  if (!owner) throw new Error("Owner access required.");
  try {
    const { postSignedOrderAlert } = await import("@/lib/order-alerts.server");
    await postSignedOrderAlert({
      event: "ping",
      test: true,
      message: "Test order alert from mytribepeptides.com",
    });
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Could not send the test alert." };
  }
});
