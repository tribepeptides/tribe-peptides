import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCents, cartTotalCents, orderTotalCents, FLAT_SHIPPING_CENTS } from "./prices";

for (const [slug, cents] of Object.entries({
  "bpc-157": 2500, "tb-500": 2500, ipamorelin: 2500, "ghk-cu": 3500,
  semax: 2500, klow: 7500, glow: 6000, t2: 7999, r3: 12000,
  nad: 5499, "mots-c": 4500, tesamorelin: 3500,
  "bpc-157-tb-500": 5500, glutathione: 6499, dsip: 3000, sermorelin: 4999,
  water: 1099, epitalon: 2000, selank: 2500, "pt-141": 3000,
  "cjc-ipamorelin": 4500, "5-amino-1mq": 3500, kpv: 2000, oxytocin: 4500,
  cerebrolysin: 4999, vip: 5999, pinealon: 4999,
})) {
  test(`${slug} uses the owner's USD price`, () => assert.equal(priceCents[slug], cents));
}
test("a removed or unpriced product cannot be totaled", () => {
  assert.throws(() => cartTotalCents([{ slug: "cjc-1295-no-dac", quantity: 1 }]));
});
test("confirmed prices determine totals", () => {
  assert.equal(cartTotalCents([{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }]), 26500);
});
test("flat-rate shipping is $12.00", () => {
  assert.equal(FLAT_SHIPPING_CENTS, 1200);
});
test("order total adds $12.00 flat-rate shipping to the subtotal", () => {
  const items = [{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }];
  assert.equal(orderTotalCents(items), 26500 + 1200);
});
test("order total refuses an empty cart", () => {
  assert.throws(() => orderTotalCents([]));
});