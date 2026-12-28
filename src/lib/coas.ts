// Owner-published lot certificates only. Use verified third-party report facts.
// Do not invent lot numbers, dates, purity, or labs. When a lab prints the lot as
// unspecified, store the report ID and label it as a report, never as a lot.

export type CoaStatus = "published" | "pending";
export type CoaIdentifierKind = "lot" | "report";

export type CoaRecord = {
  id: string;
  compoundSlug: string;
  compoundName: string;
  strength: string;
  lotNumber: string;
  identifierKind: CoaIdentifierKind;
  reportId?: string;
  sampleId?: string;
  testDate: string;
  testedDate?: string;
  labName: string;
  method: string;
  purity?: string;
  notes?: string;
  pdfUrl?: string;
  verificationUrl?: string;
  status: CoaStatus;
};

export type CoaCatalogEntry = {
  slug: string;
  name: string;
  catalog: string;
  category: string;
};

export type CoaFilters = {
  query?: string;
  compoundSlug?: string;
  category?: string;
};

export type CoaCardModel = {
  id: string;
  compoundSlug: string;
  compoundName: string;
  strength: string;
  lotNumber: string;
  identifierKind: CoaIdentifierKind;
  identifierLabel: string;
  identifierValue: string;
  reportId: string | null;
  sampleId: string | null;
  testDate: string;
  testedDate: string | null;
  labName: string;
  method: string;
  purity: string | null;
  notes: string | null;
  pdfUrl: string | null;
  verificationUrl: string | null;
};

export type CatalogLotStatus = {
  slug: string;
  name: string;
  catalog: string;
  category: string;
  publishedCount: number;
  statusLabel: string;
  pdfUrl: string | null;
  libraryHref: string | null;
};

/** Published certificates currently available in the library. */
export const coas: CoaRecord[] = [
  {
    id: "coa-wolverine-2601",
    compoundSlug: "bpc-157-tb-500",
    compoundName: "Wolverine (BPC-157 / TB-500)",
    strength: "20 mg",
    lotNumber: "2601",
    identifierKind: "lot",
    reportId: "RJ9B-9BSN",
    testDate: "2026-11-05",
    labName: "Accumark Labs",
    method: "HPLC (Identity, Purity & Quantity)",
    purity: "99.69%",
    notes: "21.858 mg total (BPC-157: 99.419%, 9.908 mg; TB-500 17-23 Fragment: 99.915%, 11.95 mg)",
    pdfUrl: "/coas/wolverine-accumark-9438.pdf",
    verificationUrl: "https://accumarklabs.com/verify?code=RJ9B-9BSN",
    status: "published",
  },
  {
    id: "coa-kpv-coa262216-004",
    compoundSlug: "kpv",
    compoundName: "KPV",
    strength: "10 mg",
    lotNumber: "COA262216-004",
    identifierKind: "report",
    reportId: "COA262216-004",
    sampleId: "BTL261027-004-004",
    testDate: "2026-11-09",
    testedDate: "2026-11-06",
    labName: "BTLabs",
    method: "FTIR (USP <197A>) & HPLC (USP <621>)",
    purity: "99.6%",
    notes: "Lot number unspecified on the lab report. Measured peptide content: 12.8 mg.",
    pdfUrl: "/coas/kpv-10mg-btlabs-coa262216-004.pdf",
    verificationUrl:
      "https://verify.btlabtesting.com/view-pdf.php?folder=COA262216-004&file=4ca0d01e-87ab-41a7-9e21-ccfcddf61340.pdf",
    status: "published",
  },
  {
    id: "coa-cjc-ipamorelin-coa262216-001",
    compoundSlug: "cjc-ipamorelin",
    compoundName: "CJC / Ipamorelin",
    strength: "10 mg",
    lotNumber: "COA262216-001",
    identifierKind: "report",
    reportId: "COA262216-001",
    sampleId: "BTL261027-004-001",
    testDate: "2026-11-09",
    testedDate: "2026-11-06",
    labName: "BTLabs",
    method: "FTIR (USP <197A>) & HPLC (USP <621>)",
    purity: "99.6%",
    notes:
      "Lot number unspecified on the lab report. Measured content: CJC-1295 5.8 mg, Ipamorelin 5.2 mg; 11.0 mg total.",
    pdfUrl: "/coas/cjc-ipamorelin-10mg-btlabs-coa262216-001.pdf",
    verificationUrl:
      "https://verify.btlabtesting.com/view-pdf.php?folder=COA262216-001&file=126f0fd0-ea09-41cb-adf9-11e9b4a63727.pdf",
    status: "published",
  },
  {
    id: "coa-t2-coa262216-003",
    compoundSlug: "t2",
    compoundName: "GLP-2 / T",
    strength: "30 mg",
    lotNumber: "COA262216-003",
    identifierKind: "report",
    reportId: "COA262216-003",
    sampleId: "BTL261027-004-003",
    testDate: "2026-11-09",
    testedDate: "2026-11-06",
    labName: "BTLabs",
    method: "FTIR (USP <197A>) & HPLC (USP <621>)",
    purity: "99.8%",
    notes:
      "Lot number unspecified on the lab report. Lab testing material and label: Tirzepatide. Measured content: 30.2 mg, 100.8%.",
    pdfUrl: "/coas/glp2-t-30mg-btlabs-coa262216-003.pdf",
    verificationUrl:
      "https://verify.btlabtesting.com/view-pdf.php?folder=COA262216-003&file=b24ca2ff-b18f-44b3-b4f2-ee679dfddd60.pdf",
    status: "published",
  },
  {
    id: "coa-r3-coa262216-002",
    compoundSlug: "r3",
    compoundName: "GLP-3 / R",
    strength: "30 mg",
    lotNumber: "COA262216-002",
    identifierKind: "report",
    reportId: "COA262216-002",
    sampleId: "BTL261027-004-002",
    testDate: "2026-11-09",
    testedDate: "2026-11-06",
    labName: "BTLabs",
    method: "FTIR (USP <197A>) & HPLC (USP <621>)",
    purity: "99.8%",
    notes:
      "Lot number unspecified on the lab report. Lab testing material and label: Retatrutide. Measured content: 30.3 mg, 101%.",
    pdfUrl: "/coas/glp3-r-30mg-btlabs-coa262216-002.pdf",
    verificationUrl:
      "https://verify.btlabtesting.com/view-pdf.php?folder=COA262216-002&file=9580d4ef-13df-421a-8a8d-419d90305b4d.pdf",
    status: "published",
  },
];

const clean = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export function publishedCoas(records: readonly CoaRecord[] = coas): CoaRecord[] {
  return records.filter((record) => record.status === "published");
}

export function publishedCoaForSlug(
  slug: string,
  records: readonly CoaRecord[] = coas,
): CoaRecord | undefined {
  return publishedCoas(records).find((record) => record.compoundSlug === slug);
}

export function coaIdentifierValue(
  record: Pick<CoaRecord, "lotNumber" | "identifierKind">,
): string {
  return record.identifierKind === "report"
    ? `Report ${record.lotNumber}`
    : `Lot ${record.lotNumber}`;
}

export function filterCoas(
  records: readonly CoaRecord[],
  filters: CoaFilters = {},
  catalog: readonly Pick<CoaCatalogEntry, "slug" | "category">[] = [],
): CoaRecord[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  const compoundSlug =
    filters.compoundSlug && filters.compoundSlug !== "all" ? filters.compoundSlug : "";
  const category =
    filters.category && filters.category.toLowerCase() !== "all" ? filters.category : "";
  const categoryBySlug = new Map(catalog.map((entry) => [entry.slug, entry.category]));

  return publishedCoas(records).filter((record) => {
    if (compoundSlug && record.compoundSlug !== compoundSlug) return false;
    if (category && categoryBySlug.get(record.compoundSlug) !== category) return false;
    if (!query) return true;
    return (
      record.compoundName.toLowerCase().includes(query) ||
      record.lotNumber.toLowerCase().includes(query) ||
      record.compoundSlug.toLowerCase().includes(query) ||
      (record.reportId?.toLowerCase().includes(query) ?? false) ||
      (record.sampleId?.toLowerCase().includes(query) ?? false)
    );
  });
}

export function coaCardModel(record: CoaRecord): CoaCardModel {
  const identifierKind = record.identifierKind ?? "lot";
  return {
    id: record.id,
    compoundSlug: record.compoundSlug,
    compoundName: record.compoundName,
    strength: record.strength,
    lotNumber: record.lotNumber,
    identifierKind,
    identifierLabel: identifierKind === "report" ? "Report ID" : "Lot number",
    identifierValue: coaIdentifierValue({ lotNumber: record.lotNumber, identifierKind }),
    reportId: clean(record.reportId),
    sampleId: clean(record.sampleId),
    testDate: record.testDate,
    testedDate: clean(record.testedDate),
    labName: record.labName,
    method: record.method,
    purity: clean(record.purity),
    notes: clean(record.notes),
    pdfUrl: clean(record.pdfUrl),
    verificationUrl: clean(record.verificationUrl),
  };
}

export function catalogLotStatus(
  catalog: readonly CoaCatalogEntry[],
  records: readonly CoaRecord[] = coas,
): CatalogLotStatus[] {
  const published = publishedCoas(records);
  return catalog.map((entry) => {
    const matches = published.filter((record) => record.compoundSlug === entry.slug);
    const publishedCount = matches.length;
    const pdfUrl = clean(matches[0]?.pdfUrl);
    return {
      slug: entry.slug,
      name: entry.name,
      catalog: entry.catalog,
      category: entry.category,
      publishedCount,
      statusLabel: publishedCount ? "COA Published" : "Certificate uploading",
      pdfUrl,
      libraryHref: publishedCount ? `/coa?compound=${encodeURIComponent(entry.slug)}` : null,
    };
  });
}
