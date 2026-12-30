import { test } from "node:test";
import assert from "node:assert/strict";
import { requestSchema, requireVerified, requireOrderingOpen } from "./checkout-rules";
import { orderingEnabled } from "./site-config";
import { normalizeHttpsOrigin, safeCaravelCheckoutUrl, usdAmount } from "./caravel-origin";

test("approved researchers can submit requests", () => assert.doesNotThrow(() => requireVerified("approved")));
test("pending researchers cannot submit requests", () => assert.throws(() => requireVerified("pending")));
test("rejected researchers cannot submit requests", () => assert.throws(() => requireVerified("rejected")));
test("order requests are blocked while ordering is switched off", () => assert.throws(() => requireOrderingOpen(false)));
test("order requests are allowed once ordering is switched on", () => assert.doesNotThrow(() => requireOrderingOpen(true)));
test("checkout is switched on", () => assert.equal(orderingEnabled, true));
test("checkout requests may include an optional coupon code", () => {
  const parsed = requestSchema.parse({
    items: [{ slug: "bpc-157", quantity: 1 }],
    name: "A Researcher",
    email: "researcher@example.com",
    address: "1 Lab Way",
    note: "",
    confirm: true,
    requestKey: "11111111-1111-4111-8111-111111111111",
    couponCode: " family20 ",
  });
  assert.equal(parsed.couponCode, " family20 ");
});
test("only https origins are accepted for Caravel site URLs", () => {
  assert.equal(normalizeHttpsOrigin("https://mytribepeptides.com"), "https://mytribepeptides.com");
  assert.equal(normalizeHttpsOrigin("http://127.0.0.1:3000"), null);
});
test("checkout amounts are two-decimal USD strings", () => {
  assert.equal(usdAmount(3499), "34.99");
  assert.equal(usdAmount(1099), "10.99");
});
test("checkout redirects stay on the Caravel hosted page", () => {
  assert.equal(
    safeCaravelCheckoutUrl("https://pay.caravelpay.app/c/chk_test_abc"),
    "https://pay.caravelpay.app/c/chk_test_abc",
  );
  assert.throws(() => safeCaravelCheckoutUrl("https://evil.example/pay"));
});
