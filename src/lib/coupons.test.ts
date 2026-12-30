import { test } from "node:test";
import assert from "node:assert/strict";
import { discountCentsFor, lookupCoupon, normalizeCouponCode } from "./coupons";
import { checkoutOrderTotals } from "./discounts";
import { FLAT_SHIPPING_CENTS, cartTotalCents, priceCents } from "./prices";

test("FAMILY20 matches after trimming and uppercasing", () => {
  assert.equal(normalizeCouponCode(" family20 "), "FAMILY20");
  const applied = lookupCoupon(" family20 ", 10000);
  assert.equal(applied.valid, true);
  if (!applied.valid) return;
  assert.equal(applied.code, "FAMILY20");
  assert.equal(applied.percentOff, 20);
  assert.equal(applied.label, "Family 20% off");
  assert.equal(applied.discountCents, 2000);
});

test("20% off rounds to the nearest cent and leaves $12 shipping unchanged", () => {
  assert.equal(discountCentsFor(4799, 20), 960);
  assert.equal(discountCentsFor(499, 20), 100);
  assert.equal(discountCentsFor(1, 20), 0);
  const items = [{ slug: "bpc-157", quantity: 1 }, { slug: "water", quantity: 1 }];
  const subtotal = cartTotalCents(items);
  assert.equal(subtotal, priceCents["bpc-157"]! + priceCents["water"]!);
  const totals = checkoutOrderTotals(items, "FAMILY20");
  assert.equal(totals.discountCents, Math.round(subtotal * 0.2));
  assert.equal(totals.shippingCents, 1200);
  assert.equal(FLAT_SHIPPING_CENTS, 1200);
  assert.equal(totals.totalCents, subtotal - totals.discountCents + 1200);
});

test("empty and unknown coupon codes are rejected", () => {
  assert.deepEqual(lookupCoupon(""), { valid: false, error: "Enter a coupon code.", discountCents: 0 });
  assert.deepEqual(lookupCoupon("   "), { valid: false, error: "Enter a coupon code.", discountCents: 0 });
  assert.deepEqual(lookupCoupon("SAVE10", 5000), {
    valid: false,
    error: "That coupon code is not valid.",
    discountCents: 0,
  });
});

test("checkout totals apply FAMILY20 on the server and ignore a blank coupon", () => {
  const items = [{ slug: "r3", quantity: 2 }, { slug: "bpc-157", quantity: 1 }];
  const withoutCoupon = checkoutOrderTotals(items);
  assert.equal(withoutCoupon.subtotalCents, 28797);
  assert.equal(withoutCoupon.discountCents, 0);
  assert.equal(withoutCoupon.couponCode, null);
  assert.equal(withoutCoupon.totalCents, 28797 + 1200);

  const withCoupon = checkoutOrderTotals(items, " family20 ");
  assert.equal(withCoupon.couponCode, "FAMILY20");
  assert.equal(withCoupon.discountCents, Math.round(28797 * 0.2));
  assert.equal(withCoupon.discountCents, 5759);
  assert.equal(withCoupon.shippingCents, 1200);
  assert.equal(withCoupon.totalCents, 28797 - 5759 + 1200);

  assert.throws(() => checkoutOrderTotals(items, "NOTAREALCODE"), /not valid/);
});
