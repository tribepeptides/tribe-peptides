import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download, ExternalLink, FileText, Mail, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { compounds } from "@/lib/compounds";
import { catalogLotStatus, coaCardModel, coas, filterCoas, publishedCoas } from "@/lib/coas";

type CoaSearch = { compound?: string };

export const Route = createFileRoute("/coa")({
  validateSearch: (search: Record<string, unknown>): CoaSearch => {
    const compound = typeof search.compound === "string" ? search.compound.trim() : "";
    return compound ? { compound } : {};
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "COA Library — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Search published third-party certificates of analysis for Tribe Peptide Research compounds. Request any remaining lot COA while batch certificates are uploaded.",
      },
      { property: "og:title", content: "COA Library — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Lot-specific COA verification for qualified laboratory research use only.",
      },
    ],
  }),
  component: CoaLibrary,
});

const categories = ["All", ...Array.from(new Set(compounds.map((compound) => compound.category)))];

function CoaLibrary() {
  const { compound } = Route.useSearch();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [compoundSlug, setCompoundSlug] = useState(compound ?? "all");
  const published = publishedCoas(coas);
  const matches = useMemo(
    () => filterCoas(coas, { query, category, compoundSlug }, compounds).map(coaCardModel),
    [query, category, compoundSlug],
  );
  const lotStatus = useMemo(() => catalogLotStatus(compounds, coas), []);
  const visibleLots = lotStatus.filter((entry) => {
    if (category !== "All" && entry.category !== category) return false;
    if (compoundSlug !== "all" && entry.slug !== compoundSlug) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      entry.name.toLowerCase().includes(needle) || entry.catalog.toLowerCase().includes(needle)
    );
  });

  useEffect(() => {
    setCompoundSlug(compound ?? "all");
  }, [compound]);

  return (
    <>
      <section className="catalog-editorial">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16 lg:py-20">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow-rule" aria-hidden="true" />
            COA Library · Research Use Only
          </p>
          <h1 className="mt-6 max-w-3xl text-[2.4rem] leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
            Lot-specific certificates of analysis
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-[1.7] text-muted-foreground md:text-lg">
            Search published batch certificates by compound, lot number, or report ID. Each record
            is tied to an independent third-party laboratory review, for qualified laboratory
            research use only.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/quality-testing" className="catalog-action-primary">
              Quality &amp; testing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="catalog-action-secondary">
              Request a lot COA
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
          <label className="block">
            <span className="eyebrow text-muted-foreground">Search compound, lot, or report</span>
            <span className="relative mt-2 block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Compound name, lot number, or report ID"
                className="w-full rounded-sm border border-input bg-card py-3 pr-4 pl-10 text-sm text-foreground outline-none focus:border-primary"
              />
            </span>
          </label>
          <label className="block">
            <span className="eyebrow text-muted-foreground">Compound</span>
            <select
              value={compoundSlug}
              onChange={(event) => setCompoundSlug(event.target.value)}
              className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="all">All compounds</option>
              {compounds.map((entry) => (
                <option key={entry.slug} value={entry.slug}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="catalog-filters" role="group" aria-label="Filter COAs by category">
          {categories.map((filter) => (
            <button
              key={filter}
              type="button"
              className="catalog-filter"
              aria-pressed={category === filter}
              onClick={() => setCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {matches.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {matches.map((record) => (
              <article
                key={record.id}
                id={record.compoundSlug}
                className="scroll-mt-24 rounded-sm border border-border/60 bg-card p-6"
              >
                <p className="eyebrow text-primary">Published certificate</p>
                <h2 className="mt-3 text-2xl">
                  <Link
                    to="/compounds/$slug"
                    params={{ slug: record.compoundSlug }}
                    className="hover:text-primary"
                  >
                    {record.compoundName}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-primary">{record.identifierValue}</p>
                <dl className="mt-5 divide-y divide-border/60 border-y border-border/60 text-sm">
                  {[
                    ["Strength", record.strength],
                    [record.identifierKind === "report" ? "Report" : "Lot", record.lotNumber],
                    [
                      record.reportId && record.reportId !== record.lotNumber ? "Report ID" : null,
                      record.reportId && record.reportId !== record.lotNumber
                        ? record.reportId
                        : null,
                    ],
                    ["Sample ID", record.sampleId],
                    ["Report date", record.testDate],
                    ["Tested", record.testedDate],
                    ["Laboratory", record.labName],
                    ["Method", record.method],
                    ["Purity", record.purity],
                    ["Notes", record.notes],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="min-w-0 break-words">{value}</dd>
                      </div>
                    ))}
                </dl>
                <div className="mt-5 flex flex-wrap gap-3">
                  {record.pdfUrl ? (
                    <>
                      <a
                        href={record.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-sm bg-primary px-4 py-2 text-xs font-semibold tracking-[0.08em] text-primary-foreground uppercase"
                      >
                        <FileText className="h-4 w-4" />
                        View PDF
                      </a>
                      <a
                        href={record.pdfUrl}
                        download
                        className="inline-flex items-center gap-2 rounded-sm border border-border px-4 py-2 text-xs font-semibold tracking-[0.08em] uppercase"
                      >
                        <Download className="h-4 w-4" />
                        Download PDF
                      </a>
                    </>
                  ) : null}
                  {record.verificationUrl ? (
                    <a
                      href={record.verificationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-primary uppercase"
                    >
                      Lab verify
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-sm border border-border/60 bg-card p-6 md:p-8">
            <p className="eyebrow text-primary">
              {published.length ? "No matching certificates" : "Batch COAs uploading"}
            </p>
            <h2 className="mt-3 text-3xl">Lot-specific COA verification</h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Tribe Peptide Research verifies every batch through independent third-party HPLC
              purity testing and mass spectrometry identity confirmation. Published certificates
              will appear here as soon as each lot file is released. Until then, researchers can
              request any lot COA directly.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="mailto:tribepeptides@gmail.com?subject=Lot%20COA%20request"
                className="catalog-action-primary"
              >
                <Mail className="h-4 w-4" />
                tribepeptides@gmail.com
              </a>
              <Link to="/contact" className="catalog-action-secondary">
                Contact page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="border-t border-border/70 surface-deep">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8">
          <p className="eyebrow text-primary">Catalog lot status</p>
          <h2 className="mt-4 max-w-3xl text-3xl">Current batch certificates</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            This list follows the live catalog. A compound stays marked as uploading until its real
            lot certificate is published in this library.
          </p>
          <div className="mt-8 divide-y divide-border/60 border-y border-border/60">
            {visibleLots.map((entry) => (
              <div
                key={entry.slug}
                className="grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <Link
                    to="/compounds/$slug"
                    params={{ slug: entry.slug }}
                    className="text-base text-foreground hover:text-primary"
                  >
                    {entry.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Catalog # {entry.catalog} · {entry.category}
                  </p>
                </div>
                {entry.publishedCount ? (
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <Link
                      to="/coa"
                      search={{ compound: entry.slug }}
                      hash={entry.slug}
                      className="text-sm text-primary"
                    >
                      {entry.statusLabel}
                    </Link>
                    {entry.pdfUrl ? (
                      <a
                        href={entry.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs tracking-[0.08em] text-muted-foreground uppercase hover:text-primary"
                      >
                        View PDF
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-primary">{entry.statusLabel}</p>
                )}
              </div>
            ))}
            {!visibleLots.length ? (
              <p className="py-6 text-sm text-muted-foreground">
                No catalog compounds match this filter.
              </p>
            ) : null}
          </div>
          <p className="eyebrow mt-8 text-[0.7rem] leading-relaxed text-muted-foreground">
            For qualified laboratory research use only. Not for human or veterinary use.
          </p>
        </div>
      </section>
    </>
  );
}
