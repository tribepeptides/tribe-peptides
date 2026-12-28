import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogAdditions } from "./catalog-additions";

test("Klow contains the owner-specified 80 mg", () => assert.equal(catalogAdditions.find(p => p.slug === "klow")?.strength, "80 mg"));
test("T2 contains the owner-specified 30 mg", () => assert.equal(catalogAdditions.find(p => p.slug === "t2")?.strength, "30 mg"));
test("R3 contains the owner-specified 30 mg", () => assert.equal(catalogAdditions.find(p => p.slug === "r3")?.strength, "30 mg"));
test("NAD contains the owner-specified 1000 mg", () => assert.equal(catalogAdditions.find(p => p.slug === "nad")?.strength, "1000 mg"));
test("the Wolverine blend is labeled BPC-157 / TB-500 20mg", () => assert.equal(catalogAdditions.find(p => p.slug === "bpc-157-tb-500")?.strength, "BPC-157 / TB-500 20mg"));
test("Water is the owner-specified 3 ml", () => assert.equal(catalogAdditions.find(p => p.slug === "water")?.strength, "3 ml"));
for (const [slug, strength] of [["glow", "70 mg"], ["mots-c", "40 mg"], ["tesamorelin", "10 mg"], ["glutathione", "1500 mg"], ["dsip", "10 mg"], ["sermorelin", "10 mg"]]) {
  test(`${slug} uses the owner's confirmed strength`, () => assert.equal(catalogAdditions.find(p => p.slug === slug)?.strength, strength));
}
for (const [slug, strength, category] of [
  ["cerebrolysin", "60 mg", "Peptide"],
  ["epitalon", "10 mg", "Peptide"],
  ["selank", "10 mg", "Peptide"],
  ["pt-141", "10 mg", "Peptide"],
  ["vip", "10 mg", "Peptide"],
  ["cjc-ipamorelin", "10 mg", "Peptide Blend"],
  ["5-amino-1mq", "50 mg", "Research Compound"],
  ["kpv", "10 mg", "Peptide"],
  ["oxytocin", "10 mg", "Peptide"],
  ["pinealon", "10 mg", "Peptide"],
] as const) {
  test(`${slug} uses the owner's confirmed strength and category`, () => {
    const product = catalogAdditions.find(p => p.slug === slug);
    assert.equal(product?.strength, strength);
    assert.equal(product?.category, category);
  });
}