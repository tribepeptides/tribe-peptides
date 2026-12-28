import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { requireOwner, newOrderSchema } from "./order-rules";

describe("owner order permissions", () => {
  test("the owner can review orders", () => {
    assert.doesNotThrow(() => requireOwner(true));
  });
  test("a customer cannot review owner orders", () => {
    assert.throws(() => requireOwner(false), /Owner access required/);
  });
});
describe("research-use-only acknowledgement", () => {
  const base = { customer_name: "A", customer_email: "a@b.co", shipping_address: "", items: [{ name: "X", quantity: 1, lot: "" }], total_cents: 0, currency: "USD" };
  test("an order without the acknowledgement is refused", () => {
    assert.equal(newOrderSchema.safeParse({ ...base, ruo_acknowledged: false }).success, false);
  });
  test("an acknowledged order is accepted", () => {
    assert.equal(newOrderSchema.safeParse({ ...base, ruo_acknowledged: true }).success, true);
  });
});
