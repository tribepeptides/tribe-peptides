import { test } from "node:test";
import assert from "node:assert/strict";
import { checkoutOrderTotals, peptideVialCount } from "./discounts";
import { FLAT_SHIPPING_CENTS, priceCents } from "./prices";

const bpc = priceCents["bpc-157"]!;
const tb500 = priceCents["tb-500"]!;
const water = priceCents["water"]!;

function vials(slug: string, quantity: number) {
  return { slug, quantity };
}

test("4 peptide vials get no multi-vial discount", () => {
  const items = [vials("bpc-157", 4)];
  const totals = checkoutOrderTotals(items);
  assert.equal(peptideVialCount(items), 4);
  assert.equal(totals.bulkPercentOff, 0);
  assert.equal(totals.appliedDiscountCents, 0);
  assert.equal(totals.appliedDiscountType, "none");
  assert.equal(totals.shippingCents, FLAT_SHIPPING_CENTS);
  assert.equal(totals.totalCents, bpc * 4 + 1200);
});

test("5 mix-and-match peptide vials get 10% off the peptide subtotal", () => {
  const items = [vials("bpc-157", 2), vials("tb-500", 3)];
  const peptideSubtotal = bpc * 2 + tb500 * 3;
  const totals = checkoutOrderTotals(items);
  assert.equal(totals.peptideVialCount, 5);
  assert.equal(totals.bulkPercentOff, 10);
  assert.equal(totals.bulkDiscountCents, Math.round(peptideSubtotal * 0.1));
  assert.equal(totals.appliedDiscountType, "bulk");
  assert.equal(totals.appliedDiscountLabel, "Multi-vial 10% off (5 vials)");
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, peptideSubtotal - totals.bulkDiscountCents + 1200);
});

test("10 peptide vials get 20% off the peptide subtotal", () => {
  const items = [vials("bpc-157", 10)];
  const peptideSubtotal = bpc * 10;
  const totals = checkoutOrderTotals(items);
  assert.equal(totals.peptideVialCount, 10);
  assert.equal(totals.bulkPercentOff, 20);
  assert.equal(totals.bulkDiscountCents, Math.round(peptideSubtotal * 0.2));
  assert.equal(totals.appliedDiscountType, "bulk");
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, peptideSubtotal - totals.bulkDiscountCents + 1200);
});

test("4 peptide vials plus 3 water bottles stay at 0% because water is excluded", () => {
  const items = [vials("bpc-157", 4), vials("water", 3)];
  const totals = checkoutOrderTotals(items);
  assert.equal(totals.peptideVialCount, 4);
  assert.equal(totals.bulkPercentOff, 0);
  assert.equal(totals.appliedDiscountCents, 0);
  assert.equal(totals.subtotalCents, bpc * 4 + water * 3);
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, bpc * 4 + water * 3 + 1200);
});

test("5 peptide vials plus 2 water bottles get 10% off peptides only", () => {
  const items = [vials("bpc-157", 5), vials("water", 2)];
  const peptideSubtotal = bpc * 5;
  const waterSubtotal = water * 2;
  const totals = checkoutOrderTotals(items);
  assert.equal(totals.peptideVialCount, 5);
  assert.equal(totals.peptideSubtotalCents, peptideSubtotal);
  assert.equal(totals.bulkPercentOff, 10);
  assert.equal(totals.bulkDiscountCents, Math.round(peptideSubtotal * 0.1));
  assert.equal(totals.subtotalCents, peptideSubtotal + waterSubtotal);
  assert.equal(water, 499);
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, peptideSubtotal + waterSubtotal - totals.bulkDiscountCents + 1200);
});

test("FAMILY20 wins over a 10% multi-vial discount and the discounts do not stack", () => {
  const items = [vials("bpc-157", 5)];
  const subtotal = bpc * 5;
  const totals = checkoutOrderTotals(items, "FAMILY20");
  assert.equal(totals.bulkDiscountCents, Math.round(subtotal * 0.1));
  assert.equal(totals.couponDiscountCents, Math.round(subtotal * 0.2));
  assert.equal(totals.appliedDiscountType, "coupon");
  assert.equal(totals.appliedCouponCode, "FAMILY20");
  assert.equal(totals.appliedDiscountCents, totals.couponDiscountCents);
  assert.equal(totals.discountsDoNotStack, false);
  assert.match(totals.offerMessage, /FAMILY20 is the better discount/);
  assert.doesNotMatch(totals.offerMessage, /10% multi-vial discount applied/);
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, subtotal - totals.couponDiscountCents + 1200);
});

test("10 peptide vials plus FAMILY20 apply a single 20% discount", () => {
  const items = [vials("bpc-157", 10)];
  const subtotal = bpc * 10;
  const totals = checkoutOrderTotals(items, " family20 ");
  const twentyPercent = Math.round(subtotal * 0.2);
  assert.equal(totals.bulkDiscountCents, twentyPercent);
  assert.equal(totals.couponDiscountCents, twentyPercent);
  assert.equal(totals.appliedDiscountCents, twentyPercent);
  assert.equal(totals.discountsDoNotStack, true);
  assert.notEqual(totals.appliedDiscountCents, twentyPercent * 2);
  assert.equal(totals.shippingCents, 1200);
  assert.equal(totals.totalCents, subtotal - twentyPercent + 1200);
});

test("flat-rate shipping stays $12.00 for every bulk and coupon case", () => {
  const cases = [
    checkoutOrderTotals([vials("bpc-157", 4)]),
    checkoutOrderTotals([vials("bpc-157", 5)]),
    checkoutOrderTotals([vials("bpc-157", 10)]),
    checkoutOrderTotals([vials("bpc-157", 4), vials("water", 3)]),
    checkoutOrderTotals([vials("bpc-157", 5), vials("water", 2)]),
    checkoutOrderTotals([vials("bpc-157", 5)], "FAMILY20"),
    checkoutOrderTotals([vials("bpc-157", 10)], "FAMILY20"),
  ];
  for (const totals of cases) {
    assert.equal(totals.shippingCents, 1200);
    assert.equal(FLAT_SHIPPING_CENTS, 1200);
    assert.equal(totals.totalCents, totals.subtotalCents - totals.appliedDiscountCents + 1200);
  }
});
