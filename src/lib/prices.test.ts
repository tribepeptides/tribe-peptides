import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCents, cartTotalCents, orderTotalCents, FLAT_SHIPPING_CENTS } from "./prices";

for (const [slug, cents] of Object.entries({
  "bpc-157": 4799, "tb-500": 5299, ipamorelin: 3899, "ghk-cu": 4099,
  semax: 3499, klow: 8099, glow: 8099, t2: 8499, r3: 11999,
  nad: 6699, "mots-c": 7199, tesamorelin: 4899,
  "bpc-157-tb-500": 8099, glutathione: 5899, dsip: 3099, sermorelin: 4499,
  water: 499, epitalon: 2999, selank: 3599, "pt-141": 3799,
  "cjc-ipamorelin": 5899, "5-amino-1mq": 5399, kpv: 3299, oxytocin: 4099,
  cerebrolysin: 4899, vip: 5399, pinealon: 3599,
})) {
  test(`${slug} uses the owner's USD price`, () => assert.equal(priceCents[slug], cents));
}
test("a removed or unpriced product cannot be totaled", () => {
  assert.throws(() => cartTotalCents([{ slug: "cjc-1295-no-dac", quantity: 1 }]));
});
test("confirmed prices determine totals", () => {
  assert.equal(cartTotalCents([{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }]), 28797);
});
test("flat-rate shipping is $12.00", () => {
  assert.equal(FLAT_SHIPPING_CENTS, 1200);
});
test("order total adds $12.00 flat-rate shipping to the subtotal", () => {
  const items = [{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }];
  assert.equal(orderTotalCents(items), 28797 + 1200);
});
test("order total refuses an empty cart", () => {
  assert.throws(() => orderTotalCents([]));
});