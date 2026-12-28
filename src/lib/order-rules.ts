import { z } from "zod";

export const orderStatuses = ["new", "processing", "shipped", "cancelled"] as const;
export const paymentStatuses = ["unpaid", "paid", "refunded"] as const;
export const orderItemSchema = z.object({
  name: z.string().trim().min(1).max(150),
  quantity: z.number().int().min(1).max(10000),
  lot: z.string().trim().max(100),
});
export const newOrderSchema = z.object({
  customer_name: z.string().trim().min(1).max(150),
  customer_email: z.string().trim().email().max(254),
  shipping_address: z.string().trim().max(1000),
  items: z.array(orderItemSchema).min(1).max(100),
  total_cents: z.number().int().min(0).max(100000000),
  currency: z.enum(["USD", "CAD"]),
  ruo_acknowledged: z.literal(true, { errorMap: () => ({ message: "Confirm the research-use-only acknowledgement." }) }),
});
export const reviewOrderSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(orderStatuses),
  payment_status: z.enum(paymentStatuses),
  tracking_number: z.string().trim().max(200),
  owner_note: z.string().trim().max(2000),
});
export function requireOwner(isAdmin: boolean) {
  if (!isAdmin) throw new Error("Owner access required.");
}
export type OrderItem = z.infer<typeof orderItemSchema>;