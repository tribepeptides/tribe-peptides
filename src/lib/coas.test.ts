import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  catalogLotStatus,
  coaCardModel,
  coaIdentifierValue,
  coas,
  filterCoas,
  publishedCoaForSlug,
  publishedCoas,
  type CoaRecord,
} from "./coas";
import { catalogAdditions } from "./catalog-additions";

const catalog = [
  { slug: "bpc-157", name: "BPC-157", catalog: "TRB-001", category: "Peptide" },
  { slug: "klow", name: "Klow", catalog: "TRB-007", category: "Research Compound" },
  {
    slug: "cjc-ipamorelin",
    name: "CJC / Ipamorelin",
    catalog: "TRB-024",
    category: "Peptide Blend",
  },
];

const fixtures: CoaRecord[] = [
  {
    id: "coa-bpc-a",
    compoundSlug: "bpc-157",
    compoundName: "BPC-157",
    strength: "10 mg",
    lotNumber: "LOT-BPC-A",
    identifierKind: "lot",
    testDate: "2026-01-12",
    labName: "Independent analytical lab",
    method: "HPLC / Mass Spectrometry",
    purity: "99.1%",
    pdfUrl: "/coas/bpc-157-lot-a.pdf",
    verificationUrl: "https://example.test/verify/bpc-a",
    status: "published",
  },
  {
    id: "coa-klow-a",
    compoundSlug: "klow",
    compoundName: "Klow",
    strength: "80 mg",
    lotNumber: "LOT-KLOW-A",
    identifierKind: "lot",
    testDate: "2026-02-03",
    labName: "Independent analytical lab",
    method: "HPLC",
    status: "published",
  },
  {
    id: "coa-blend-pending",
    compoundSlug: "cjc-ipamorelin",
    compoundName: "CJC / Ipamorelin",
    strength: "10 mg",
    lotNumber: "LOT-BLEND-PENDING",
    identifierKind: "lot",
    testDate: "2026-03-01",
    labName: "Independent analytical lab",
    method: "HPLC / Mass Spectrometry",
    status: "pending",
  },
];

test("the live COA library publishes the twenty-one verified third-party reports", () => {
  assert.deepEqual(
    publishedCoas().map((record) => record.compoundSlug),
    [
      "bpc-157-tb-500",
      "kpv",
      "cjc-ipamorelin",
      "t2",
      "r3",
      "bpc-157",
      "tb-500",
      "ipamorelin",
      "ghk-cu",
      "semax",
      "klow",
      "glow",
      "nad",
      "mots-c",
      "tesamorelin",
      "glutathione",
      "dsip",
      "epitalon",
      "selank",
      "pt-141",
      "5-amino-1mq",
    ],
  );
  assert.equal(publishedCoas().length, 21);
  assert.equal(
    coas.every((record) => record.status === "published"),
    true,
  );
  const wolverine = publishedCoaForSlug("bpc-157-tb-500");
  assert.equal(wolverine?.lotNumber, "2601");
  assert.equal(wolverine?.identifierKind, "lot");
  assert.equal(coaIdentifierValue(wolverine!), "Lot 2601");
  for (const slug of ["kpv", "cjc-ipamorelin", "t2", "r3"]) {
    const record = publishedCoaForSlug(slug);
    assert.equal(record?.identifierKind, "report");
    assert.match(record?.lotNumber ?? "", /^COA262216-00[1-4]$/);
    assert.equal(coaIdentifierValue(record!), `Report ${record?.lotNumber}`);
    assert.match(record?.notes ?? "", /Lot number unspecified/);
  }
  const bpc = publishedCoaForSlug("bpc-157");
  assert.equal(bpc?.lotNumber, "12120826BC10");
  assert.equal(bpc?.identifierKind, "lot");
  assert.equal(bpc?.reportId, "CST33024215");
  assert.equal(coaIdentifierValue(bpc!), "Lot 12120826BC10");
});

test("product lot labels use published COA identifiers and omit unpublished products", () => {
  const catalogSlugs = [
    "bpc-157",
    "tb-500",
    "ipamorelin",
    "ghk-cu",
    "semax",
    ...catalogAdditions.map((product) => product.slug),
  ];
  const unpublished = catalogSlugs.filter((slug) => !publishedCoaForSlug(slug)).sort();
  assert.deepEqual(unpublished, ["cerebrolysin", "oxytocin", "pinealon", "sermorelin", "vip", "water"]);
  assert.equal(coaIdentifierValue(publishedCoaForSlug("bpc-157")!), "Lot 12120826BC10");
  assert.equal(coaIdentifierValue(publishedCoaForSlug("bpc-157-tb-500")!), "Lot 2601");
  assert.equal(coaIdentifierValue(publishedCoaForSlug("kpv")!), "Report COA262216-004");
  assert.equal(publishedCoaForSlug("kpv")?.identifierKind, "report");
  assert.equal(publishedCoaForSlug("sermorelin"), undefined);
});

test("published PDF files exist for every live certificate", () => {
  for (const record of publishedCoas()) {
    assert.ok(record.pdfUrl?.startsWith("/coas/"));
    const file = resolve("public", record.pdfUrl!.slice(1));
    assert.equal(existsSync(file), true, `${record.pdfUrl} is missing`);
  }
});

test("pending certificates stay out of the published library", () => {
  assert.deepEqual(
    publishedCoas(fixtures).map((record) => record.id),
    ["coa-bpc-a", "coa-klow-a"],
  );
});

test("search matches compound name or lot number", () => {
  assert.deepEqual(
    filterCoas(fixtures, { query: "bpc" }, catalog).map((record) => record.id),
    ["coa-bpc-a"],
  );
  assert.deepEqual(
    filterCoas(fixtures, { query: "lot-klow" }, catalog).map((record) => record.id),
    ["coa-klow-a"],
  );
  assert.deepEqual(filterCoas(fixtures, { query: "LOT-BLEND-PENDING" }, catalog), []);
  assert.deepEqual(
    filterCoas(coas, { query: "COA262216-004" }).map((record) => record.compoundSlug),
    ["kpv"],
  );
});

test("compound and category filters narrow published certificates", () => {
  assert.deepEqual(
    filterCoas(fixtures, { compoundSlug: "klow" }, catalog).map((record) => record.id),
    ["coa-klow-a"],
  );
  assert.deepEqual(
    filterCoas(fixtures, { category: "Peptide" }, catalog).map((record) => record.id),
    ["coa-bpc-a"],
  );
  assert.deepEqual(
    filterCoas(fixtures, { category: "All" }, catalog).map((record) => record.id),
    ["coa-bpc-a", "coa-klow-a"],
  );
  assert.equal(filterCoas(coas, { category: "All" }, []).length, 21);
  assert.deepEqual(filterCoas(fixtures, { query: "klow", category: "Peptide" }, catalog), []);
});

test("published cards expose lot fields and optional PDF or lab links", () => {
  const withFiles = fixtures[0];
  const withoutFiles = fixtures[1];
  assert.ok(withFiles);
  assert.ok(withoutFiles);
  assert.deepEqual(coaCardModel(withFiles), {
    id: "coa-bpc-a",
    compoundSlug: "bpc-157",
    compoundName: "BPC-157",
    strength: "10 mg",
    lotNumber: "LOT-BPC-A",
    identifierKind: "lot",
    identifierLabel: "Lot number",
    identifierValue: "Lot LOT-BPC-A",
    reportId: null,
    sampleId: null,
    testDate: "2026-01-12",
    testedDate: null,
    labName: "Independent analytical lab",
    method: "HPLC / Mass Spectrometry",
    purity: "99.1%",
    notes: null,
    pdfUrl: "/coas/bpc-157-lot-a.pdf",
    verificationUrl: "https://example.test/verify/bpc-a",
  });
  assert.equal(coaCardModel(withoutFiles).purity, null);
  assert.equal(coaCardModel(withoutFiles).pdfUrl, null);
  assert.equal(coaCardModel(withoutFiles).verificationUrl, null);
  const kpv = publishedCoaForSlug("kpv");
  assert.ok(kpv);
  assert.equal(coaCardModel(kpv).identifierLabel, "Report ID");
  assert.equal(coaCardModel(kpv).identifierValue, "Report COA262216-004");
});

test("catalog lot status reports uploading until a published certificate exists", () => {
  const status = catalogLotStatus(catalog, fixtures);
  assert.equal(status[0]?.statusLabel, "COA Published");
  assert.equal(status[1]?.statusLabel, "COA Published");
  assert.equal(status[2]?.publishedCount, 0);
  assert.equal(status[2]?.statusLabel, "Certificate uploading");
  assert.equal(catalogLotStatus(catalog)[0]?.statusLabel, "COA Published");
  assert.equal(catalogLotStatus(catalog)[0]?.pdfUrl, "/coas/bpc-157-10mg-custides-CST33024215.pdf");
  assert.equal(catalogLotStatus(catalog)[1]?.statusLabel, "COA Published");
  assert.equal(catalogLotStatus(catalog, coas)[2]?.statusLabel, "COA Published");
  assert.equal(
    catalogLotStatus(catalog, coas)[2]?.pdfUrl,
    "/coas/cjc-ipamorelin-10mg-btlabs-coa262216-001.pdf",
  );
});
