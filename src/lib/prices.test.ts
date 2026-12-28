import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCents, cartTotalCents } from "./prices";

for (const [slug, cents] of Object.entries({
  "bpc-157": 3499, "tb-500": 3499, ipamorelin: 4999, "ghk-cu": 4499,
  semax: 2999, klow: 8499, glow: 6999, t2: 7999, r3: 11999,
  nad: 5499, "mots-c": 5499, tesamorelin: 5499,
  "bpc-157-tb-500": 6499, glutathione: 6499, dsip: 3999, sermorelin: 4999,
  water: 1099,
})) {
  test(`${slug} uses the owner's USD price`, () => assert.equal(priceCents[slug], cents));
}
test("a removed or unpriced product cannot be totaled", () => {
  assert.throws(() => cartTotalCents([{ slug: "cjc-1295-no-dac", quantity: 1 }]));
});
for (const slug of ["cerebrolysin", "epitalon", "selank", "pt-141", "vip", "cjc-ipamorelin", "5-amino-1mq", "kpv", "oxytocin", "pinealon"]) {
  test(`${slug} stays unpriced until the owner confirms a price`, () => {
    assert.equal(priceCents[slug], undefined);
    assert.throws(() => cartTotalCents([{ slug, quantity: 1 }]));
  });
}
test("confirmed prices determine totals", () => {
  assert.equal(cartTotalCents([{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }]), 27497);
});