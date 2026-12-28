import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { newOrderSchema, reviewOrderSchema, requireOwner } from "@/lib/order-rules";

export const listOwnerOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error) throw new Error("Could not verify owner access.");
    if (role.data !== true) return { allowed: false, orders: [] };
    // Page through the Data API instead of silently truncating the owner's order history.
    const orders = [];
    for (let offset = 0; ; offset += 500) {
      const result = await context.supabase.from("orders").select("*")
        .order("created_at", { ascending: false }).order("id").range(offset, offset + 499);
      if (result.error) throw new Error("Could not load orders. Please try again.");
      orders.push(...result.data);
      if (result.data.length < 500) break;
    }
    return { allowed: true, orders };
  });

export const recordOwnerOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => newOrderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    requireOwner(!role.error && role.data === true);
    const result = await context.supabase.from("orders").insert({ ...(({ ruo_acknowledged, ...rest }) => rest)(data), ruo_acknowledged_at: new Date().toISOString(), created_by: context.userId }).select("id").single();
    if (result.error) throw new Error("Could not record the order. Please try again.");
    return result.data;
  });

export const reviewOwnerOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewOrderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    requireOwner(!role.error && role.data === true);
    const { id, ...changes } = data;
    const result = await context.supabase.from("orders").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id).select("id").single();
    if (result.error) throw new Error("Could not save the order review. Please try again.");
    return result.data;
  });