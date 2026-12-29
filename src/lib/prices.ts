// Owner-set USD prices in cents, keyed by catalog slug. Leave a product out until its price is confirmed;
// crypto checkout refuses carts containing unpriced products instead of guessing.
export const priceCents: Record<string, number> = {
  "bpc-157": 2500,
  "tb-500": 2500,
  ipamorelin: 2500,
  "ghk-cu": 3500,
  semax: 2500,
  klow: 7500,
  glow: 6000,
  t2: 7999,
  r3: 12000,
  nad: 5499,
  "mots-c": 4500,
  tesamorelin: 3500,
  "bpc-157-tb-500": 5500,
  glutathione: 6499,
  dsip: 3000,
  sermorelin: 4999,
  water: 1099,
  epitalon: 2000,
  selank: 2500,
  "pt-141": 3000,
  "cjc-ipamorelin": 4500,
  "5-amino-1mq": 3500,
  kpv: 2000,
  oxytocin: 4500,
  cerebrolysin: 4999,
  vip: 5999,
  pinealon: 4999,
};

export const FLAT_SHIPPING_CENTS = 1200;

export function cartTotalCents(items: { slug: string; quantity: number }[], prices: Record<string, number> = priceCents) {
  return items.reduce((sum, item) => {
    const price = prices[item.slug];
    if (!price || price <= 0) throw new Error("One or more products don't have a price yet. Please contact us to order.");
    return sum + price * item.quantity;
  }, 0);
}

export function orderTotalCents(items: { slug: string; quantity: number }[], prices: Record<string, number> = priceCents) {
  if (!items.length) throw new Error("Add at least one product before checkout.");
  return cartTotalCents(items, prices) + FLAT_SHIPPING_CENTS;
}

export const formatUsd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
