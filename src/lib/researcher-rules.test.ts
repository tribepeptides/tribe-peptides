import { test } from "node:test";
import assert from "node:assert/strict";
import { verificationInput, normalizeContactEmail } from "./researcher-rules";

const submission = {
  fullName: "Ada Researcher",
  role: "Principal investigator",
  researcherType: "independent",
  institution: "",
  researchScope: "",
  contactEmail: "ada@example.com",
  country: "United States",
  confirm: "on",
};

test("accepts a complete independent submission", () => {
  assert.doesNotThrow(() => verificationInput.parse(submission));
});

test("rejects a missing contact email", () => {
  assert.throws(() => verificationInput.parse({ ...submission, contactEmail: "" }));
});

test("rejects a malformed contact email", () => {
  assert.throws(() => verificationInput.parse({ ...submission, contactEmail: "not-an-email" }));
});

test("rejects a country outside the published list", () => {
  assert.throws(() => verificationInput.parse({ ...submission, country: "Mars" }));
});

test("rejects a missing country", () => {
  assert.throws(() => verificationInput.parse({ ...submission, country: "" }));
});

test("requires an institution for laboratory researchers", () => {
  assert.throws(() => verificationInput.parse({ ...submission, researcherType: "laboratory" }));
});

test("independent researchers may leave the institution blank", () => {
  assert.doesNotThrow(() =>
    verificationInput.parse({ ...submission, researcherType: "independent", institution: "" }),
  );
});

test("contact emails are stored lowercased and trimmed", () => {
  assert.equal(normalizeContactEmail("  Ada@Example.COM "), "ada@example.com");
});
