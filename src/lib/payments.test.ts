import { test } from "node:test";
import assert from "node:assert/strict";
import { cartTotalCents } from "./prices";
import { signIpn, paymentStatusFor } from "./nowpayments";
test("cart total multiplies price by quantity", () => assert.equal(cartTotalCents([{ slug: "a", quantity: 2 }, { slug: "b", quantity: 1 }], { a: 4500, b: 1000 }), 10000));
test("checkout refuses unpriced products", () => assert.throws(() => cartTotalCents([{ slug: "x", quantity: 1 }], {})));
test("signature ignores key order", async () => assert.equal(await signIpn({ b: 1, a: { d: 2, c: 3 } }, "s"), await signIpn({ a: { c: 3, d: 2 }, b: 1 }, "s")));
test("signature changes with the secret", async () => assert.notEqual(await signIpn({ a: 1 }, "s1"), await signIpn({ a: 1 }, "s2")));
test("only finished payments mark orders paid", () => { assert.equal(paymentStatusFor("finished"), "paid"); assert.equal(paymentStatusFor("partially_paid"), "unpaid"); assert.equal(paymentStatusFor("confirming"), "unpaid"); });
