// Owner-set USD prices in cents, keyed by catalog slug. Leave a product out until its price is confirmed;
// crypto checkout refuses carts containing unpriced products instead of guessing.
export const priceCents: Record<string, number> = {
  "bpc-157": 4799,
  "tb-500": 5299,
  ipamorelin: 3899,
  "ghk-cu": 4099,
  semax: 3499,
  klow: 8099,
  glow: 8099,
  t2: 8499,
  r3: 11999,
  nad: 6699,
  "mots-c": 7199,
  tesamorelin: 4899,
  "bpc-157-tb-500": 8099,
  glutathione: 5899,
  dsip: 3099,
  sermorelin: 4499,
  water: 499,
  epitalon: 2999,
  selank: 3599,
  "pt-141": 3799,
  "cjc-ipamorelin": 5899,
  "5-amino-1mq": 5399,
  kpv: 3299,
  oxytocin: 4099,
  cerebrolysin: 4899,
  vip: 5399,
  pinealon: 3599,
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
