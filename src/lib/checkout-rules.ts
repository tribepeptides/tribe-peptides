import { z } from "zod";
import { cartSchema } from "@/lib/cart";
import { orderingEnabled } from "@/lib/site-config";

export const requestSchema = z.object({
  items: cartSchema.min(1),
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(200),
  address: z.string().trim().min(1).max(1000),
  note: z.string().trim().max(2000),
  confirm: z.literal(true),
  requestKey: z.string().uuid(),
  couponCode: z.string().max(40).optional(),
});

export function requireVerified(status: string | undefined) {
  if (status !== "approved") throw new Error("Researcher verification is required before submitting an order request.");
}

export function requireOrderingOpen(enabled: boolean = orderingEnabled) {
  if (!enabled) throw new Error("Order requests are not open yet. Please check back soon.");
}
