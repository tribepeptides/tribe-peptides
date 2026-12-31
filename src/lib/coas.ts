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
  {
    id: "coa-bpc-157-CST33024215",
    compoundSlug: "bpc-157",
    compoundName: "BPC-157",
    strength: "10 mg",
    lotNumber: "12120826BC10",
    identifierKind: "lot",
    reportId: "CST33024215",
    testDate: "2026-12-25",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.83%",
    notes: "Measured peptide content: 10.838 mg. COA Coalition code: CST33024215 (Lab key: CSTLPCC3MZRO).",
    pdfUrl: "/coas/bpc-157-10mg-custides-CST33024215.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-tb-500-coac2611111134",
    compoundSlug: "tb-500",
    compoundName: "TB-500",
    strength: "10 mg",
    lotNumber: "07-10-23-TB10",
    identifierKind: "lot",
    reportId: "coac2611111134",
    testDate: "2026-11-13",
    labName: "Freedom Diagnostics",
    method: "HPLC & LC-MS (Identity, Purity & Quantity)",
    purity: "99.00%",
    notes: "Measured peptide content: 10.38 mg. COA Coalition code: coac2611111134.",
    pdfUrl: "/coas/tb-500-10mg-freedom-coac2611111134.pdf",
    verificationUrl: "https://freedomdiagnosticstesting.com",
    status: "published",
  },
  {
    id: "coa-ipamorelin-coac2612094065",
    compoundSlug: "ipamorelin",
    compoundName: "Ipamorelin",
    strength: "10 mg",
    lotNumber: "01112426IP10",
    identifierKind: "lot",
    reportId: "coac2612094065",
    testDate: "2026-12-10",
    labName: "Freedom Diagnostics",
    method: "HPLC & LC-MS (Identity, Purity & Quantity)",
    purity: "99.96%",
    notes: "Measured peptide content: 12.96 mg. COA Coalition code: coac2612094065.",
    pdfUrl: "/coas/ipamorelin-10mg-freedom-coac2612094065.pdf",
    verificationUrl: "https://freedomdiagnosticstesting.com",
    status: "published",
  },
  {
    id: "coa-ghk-cu-CST85461679",
    compoundSlug: "ghk-cu",
    compoundName: "GHK-Cu",
    strength: "100 mg",
    lotNumber: "13112426CU100",
    identifierKind: "lot",
    reportId: "CST85461679",
    testDate: "2026-12-08",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.13%",
    notes: "Measured peptide content: 102.850 mg. COA Coalition code: CST85461679 (Lab key: CSTVOGDVI8DJ).",
    pdfUrl: "/coas/ghk-cu-100mg-custides-CST85461679.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-semax-CST13244764",
    compoundSlug: "semax",
    compoundName: "Semax",
    strength: "10 mg",
    lotNumber: "071130XA10",
    identifierKind: "lot",
    reportId: "CST13244764",
    testDate: "2026-12-07",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.26%",
    notes: "Measured peptide content: 9.454 mg. COA Coalition code: CST13244764 (Lab key: CST2NPPGWVS8).",
    pdfUrl: "/coas/semax-10mg-custides-CST13244764.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-klow-CST92702134",
    compoundSlug: "klow",
    compoundName: "Klow",
    strength: "80 mg",
    lotNumber: "12120826KLOW80",
    identifierKind: "lot",
    reportId: "CST92702134",
    testDate: "2026-12-18",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.62%",
    notes:
      "Measured peptide content: GHK 58.665 mg, KPV 9.508 mg, BPC 9.619 mg, TB 9.013 mg. COA Coalition code: CST92702134 (Lab key: CSTI5DOK9P0T).",
    pdfUrl: "/coas/klow-80mg-custides-CST92702134.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-glow-CST70196704",
    compoundSlug: "glow",
    compoundName: "Glow",
    strength: "70 mg",
    lotNumber: "12120826GLOW",
    identifierKind: "lot",
    reportId: "CST70196704",
    testDate: "2026-12-25",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.86%",
    notes:
      "Measured peptide content: GHK 60.935 mg, BPC 8.316 mg, TB 8.599 mg. COA Coalition code: CST70196704 (Lab key: CSTFVC62GO2K).",
    pdfUrl: "/coas/glow-70mg-custides-CST70196704.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-nad-081026NJ1000",
    compoundSlug: "nad",
    compoundName: "NAD",
    strength: "1000 mg",
    lotNumber: "081026NJ1000",
    identifierKind: "lot",
    reportId: "081026NJ1000",
    testDate: "2026-11-07",
    labName: "Pristin Bio",
    method: "HPLC (Identity, Purity & Quantity)",
    purity: "99.8%",
    notes: "Measured content: 1089.5 mg. COA Coalition code: 081026NJ1000 (Lab key: MdJA).",
    pdfUrl: "/coas/nad-1000mg-pristin-081026NJ1000.pdf",
    verificationUrl: "https://pristinbio.com",
    status: "published",
  },
  {
    id: "coa-mots-c-CST05960493",
    compoundSlug: "mots-c",
    compoundName: "MOTS-c",
    strength: "40 mg",
    lotNumber: "071130MS40",
    identifierKind: "lot",
    reportId: "CST05960493",
    testDate: "2026-12-07",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.68%",
    notes: "Measured peptide content: 42.068 mg. COA Coalition code: CST05960493 (Lab key: CSTQDG33NHWZ).",
    pdfUrl: "/coas/mots-c-40mg-custides-CST05960493.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-tesamorelin-E0P8K2D1",
    compoundSlug: "tesamorelin",
    compoundName: "Tesamorelin",
    strength: "10 mg",
    lotNumber: "E0P8K2D1",
    identifierKind: "lot",
    reportId: "E0P8K2D1",
    testDate: "2026-12-23",
    labName: "Pristin Bio",
    method: "HPLC (Identity, Purity & Quantity)",
    purity: "99.02%",
    notes: "Measured peptide content: 10.43 mg. COA Coalition code: E0P8K2D1 (Lab key: tfJB).",
    pdfUrl: "/coas/tesamorelin-10mg-pristin-E0P8K2D1.pdf",
    verificationUrl: "https://pristinbio.com",
    status: "published",
  },
  {
    id: "coa-glutathione-12111726GTT1500",
    compoundSlug: "glutathione",
    compoundName: "Glutathione",
    strength: "1500 mg",
    lotNumber: "12111726GTT1500",
    identifierKind: "lot",
    reportId: "12111726GTT1500",
    testDate: "2026-12-05",
    labName: "Pristin Bio",
    method: "HPLC (Identity, Purity & Quantity)",
    purity: "99.78%",
    notes: "Measured content: 1489.5 mg. COA Coalition code: 12111726GTT1500 (Lab key: HALn).",
    pdfUrl: "/coas/glutathione-1500mg-pristin-12111726GTT1500.pdf",
    verificationUrl: "https://pristinbio.com",
    status: "published",
  },
  {
    id: "coa-dsip-CST83148574",
    compoundSlug: "dsip",
    compoundName: "DSIP",
    strength: "10 mg",
    lotNumber: "12120826DS10",
    identifierKind: "lot",
    reportId: "CST83148574",
    testDate: "2026-12-18",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.67%",
    notes: "Measured peptide content: 10.003 mg. COA Coalition code: CST83148574 (Lab key: CSTSZI9S5RRG).",
    pdfUrl: "/coas/dsip-10mg-custides-CST83148574.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-epitalon-CST18108137",
    compoundSlug: "epitalon",
    compoundName: "Epitalon",
    strength: "10 mg",
    lotNumber: "12121826ET10GB",
    identifierKind: "lot",
    reportId: "CST18108137",
    testDate: "2026-12-28",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.19%",
    notes: "Measured peptide content: 10.566 mg. COA Coalition code: CST18108137 (Lab key: CSTN9L7FM6RB).",
    pdfUrl: "/coas/epitalon-10mg-custides-CST18108137.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-selank-CST49289955",
    compoundSlug: "selank",
    compoundName: "Selank",
    strength: "10 mg",
    lotNumber: "071130SK10",
    identifierKind: "lot",
    reportId: "CST49289955",
    testDate: "2026-12-07",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.34%",
    notes: "Measured peptide content: 9.580 mg. COA Coalition code: CST49289955 (Lab key: CST9NHGOSC75).",
    pdfUrl: "/coas/selank-10mg-custides-CST49289955.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-pt-141-CST60049591",
    compoundSlug: "pt-141",
    compoundName: "PT-141",
    strength: "10 mg",
    lotNumber: "12120826PT10",
    identifierKind: "lot",
    reportId: "CST60049591",
    testDate: "2026-12-18",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.87%",
    notes: "Measured peptide content: 9.019 mg. COA Coalition code: CST60049591 (Lab key: CST7CRAQVDF6).",
    pdfUrl: "/coas/pt-141-10mg-custides-CST60049591.pdf",
    verificationUrl: "https://www.custide.com/verify/",
    status: "published",
  },
  {
    id: "coa-5-amino-1mq-CST18393474",
    compoundSlug: "5-amino-1mq",
    compoundName: "5-Amino-1MQ",
    strength: "50 mg",
    lotNumber: "1212082650AM",
    identifierKind: "lot",
    reportId: "CST18393474",
    testDate: "2026-12-25",
    labName: "Custides (CST Laboratory)",
    method: "HPLC & MS (Identity, Purity & Quantity)",
    purity: "99.20%",
    notes: "Measured peptide content: 51.625 mg. COA Coalition code: CST18393474 (Lab key: CSTSOUOQO6Q9).",
    pdfUrl: "/coas/5-amino-1mq-50mg-custides-CST18393474.pdf",
    verificationUrl: "https://www.custide.com/verify/",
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
