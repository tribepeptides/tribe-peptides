// Owner-set USD prices in cents, keyed by catalog slug. Leave a product out until its price is confirmed;
// crypto checkout refuses carts containing unpriced products instead of guessing.
export const priceCents: Record<string, number> = {
  "bpc-157": 3499,
  "tb-500": 3499,
  ipamorelin: 4999,
  "ghk-cu": 4499,
  semax: 2999,
  klow: 8499,
  glow: 6999,
  t2: 7999,
  r3: 11999,
  nad: 5499,
  "mots-c": 5499,
  tesamorelin: 5499,
  "bpc-157-tb-500": 6499,
  glutathione: 6499,
  dsip: 3999,
  sermorelin: 4999,
  water: 1099,
};

export function cartTotalCents(items: { slug: string; quantity: number }[], prices: Record<string, number> = priceCents) {
  return items.reduce((sum, item) => {
    const price = prices[item.slug];
    if (!price || price <= 0) throw new Error("One or more products don't have a price yet. Please contact us to order.");
    return sum + price * item.quantity;
  }, 0);
}
export const formatUsd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
