import { useEffect, useState } from "react";
import { z } from "zod";
export const cartSchema = z.array(z.object({ slug: z.string().max(100), quantity: z.number().int().min(1).max(10000) })).max(100);
export type CartItem = z.infer<typeof cartSchema>[number];
const key = "tribe-order-cart";
function read(): CartItem[] {
  try { const parsed = cartSchema.safeParse(JSON.parse(localStorage.getItem(key) ?? "[]")); return parsed.success ? parsed.data : []; } catch { return []; }
}
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { const sync = () => setItems(read()); sync(); window.addEventListener("tribe-cart", sync); window.addEventListener("storage", sync); return () => { window.removeEventListener("tribe-cart", sync); window.removeEventListener("storage", sync); }; }, []);
  function write(next: CartItem[]) { localStorage.setItem(key, JSON.stringify(next)); setItems(next); window.dispatchEvent(new Event("tribe-cart")); }
  return { items, add: (slug: string) => { const current = read(); const found = current.find((item) => item.slug === slug); write(found ? current.map((item) => item.slug === slug ? { ...item, quantity: Math.min(item.quantity + 1, 10000) } : item) : [...current, { slug, quantity: 1 }]); }, quantity: (slug: string, quantity: number) => write(read().map((item) => item.slug === slug ? { ...item, quantity: Math.max(1, Math.min(10000, quantity)) } : item)), remove: (slug: string) => write(read().filter((item) => item.slug !== slug)), clear: () => write([]) };
}