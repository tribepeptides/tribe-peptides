import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

import { isOwnerEmail, orderAlertHeaders, signOrderAlert } from "./order-alerts.server";

test("signOrderAlert returns a Stripe-style t=,v1= HMAC-SHA256 header", () => {
  const body = '{"event":"order.paid"}';
  const header = signOrderAlert("alert-secret", body, 1794233052);
  const expected = createHmac("sha256", "alert-secret").update(`1794233052.${body}`).digest("hex");
  assert.equal(header, `t=1794233052,v1=${expected}`);
  assert.match(header, /^t=\d+,v1=[0-9a-f]{64}$/);
});

test("order alert headers include Authorization Bearer and JSON content type", () => {
  const body = '{"event":"ping"}';
  const headers = orderAlertHeaders("alert-secret", body);
  assert.equal(headers["Content-Type"], "application/json");
  assert.equal(headers.Authorization, "Bearer alert-secret");
  assert.match(headers["X-Tribe-Signature"] ?? "", /^t=\d+,v1=[0-9a-f]{64}$/);
});

test("isOwnerEmail accepts the default owner addresses case-insensitively", () => {
  const previous = process.env.OWNER_EMAILS;
  delete process.env.OWNER_EMAILS;
  try {
    assert.equal(isOwnerEmail("Levi@MyTribePeptides.com"), true);
    assert.equal(isOwnerEmail("tribepeptides@gmail.com"), true);
    assert.equal(isOwnerEmail("customer@example.com"), false);
    assert.equal(isOwnerEmail(null), false);
  } finally {
    if (previous === undefined) delete process.env.OWNER_EMAILS;
    else process.env.OWNER_EMAILS = previous;
  }
});
