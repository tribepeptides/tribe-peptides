import { test } from "node:test";
import assert from "node:assert/strict";
import { signCaravel, signaturesMatch, timestampFresh } from "./caravel-sign";

const secret = "9b2e7c4a1f6d8e3b5a0c9d2f7e4b1a6c3d8f5e2b9a7c4d1e6f3b8a5c2d9e7f4a";
const body =
  '{"order_id":"1042","amount":"136.41","currency":"USD","return_url":"https://shop.example/thanks","cancel_url":"https://shop.example/cart","callback_url":"https://shop.example/webhooks/caravel"}';

test("checkout request signature matches the Caravel docs example", () => {
  assert.equal(
    signCaravel(secret, "1794233052", "POST", "/v1/checkouts", body),
    "34fd1584ba0f542dd68864a0a4c77df7c2a8532a4b254b4e865ad98e78ee2c4c",
  );
});

test("webhook signatures compare in constant time and reject tampering", () => {
  const signature = signCaravel(secret, "1794233052", "POST", "/api/webhooks/caravel", '{"id":"evt_1"}');
  assert.equal(signaturesMatch(signature, signature), true);
  assert.equal(signaturesMatch(signature, signature.replace(/.$/, "0")), false);
});

test("webhook timestamps older than 300 seconds are rejected", () => {
  assert.equal(timestampFresh("1000", 1200), true);
  assert.equal(timestampFresh("1000", 1400), false);
  assert.equal(timestampFresh("nope", 1000), false);
});
