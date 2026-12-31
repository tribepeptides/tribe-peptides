import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { formatUsd, priceCents } from "@/lib/prices";

import { compounds } from "@/lib/compounds";
import { coaIdentifierValue, publishedCoaForSlug } from "@/lib/coas";

const catalogFilters = [
  "All",
  ...Array.from(new Set(compounds.map((compound) => compound.category))),
];

export const Route = createFileRoute("/compounds/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Research Compounds — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Browse the Tribe Peptide Research catalog of research peptides and compounds, with lot-specific analytical documentation available online.",
      },
      { property: "og:title", content: "Research Compounds — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Browse the catalog of research peptides and compounds, with lot-specific analytical documentation available online.",
      },
    ],
  }),
  component: CompoundsIndex,
});

function CompoundsIndex() {
  const [activeFilter, setActiveFilter] = useState("All");
  const visibleCompounds = useMemo(
    () =>
      activeFilter === "All"
        ? compounds
        : compounds.filter((compound) => compound.category === activeFilter),
    [activeFilter],
  );

  return (
    <>
      <section className="catalog-editorial">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16 lg:py-20">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow-rule" aria-hidden="true" />
            Catalog · Research Use Only
          </p>
          <h1 className="mt-6 max-w-3xl text-[2.4rem] leading-[1.08] tracking-[-0.01em] text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
            Research Compounds
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-[1.7] text-muted-foreground md:text-lg">
            Lot-specific certificates of analysis and independent analytical records
            are available online for every compound, for qualified laboratory research
            use only.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/coa"
              className="catalog-action-primary"
            >
              COA Library
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/quality-testing" className="catalog-action-secondary">
              Quality &amp; testing
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="catalog-filters" role="group" aria-label="Filter catalog by category">
            {catalogFilters.map((filter) => {
              const pressed = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  className="catalog-filter"
                  aria-pressed={pressed}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCompounds.map((compound) => {
            const publishedCoa = publishedCoaForSlug(compound.slug);
            return (
            <article
              key={compound.slug}
              className="tribal-card flex flex-col rounded-sm border border-border/60 bg-card shadow-[var(--shadow-elevated)]"
            >
                  <img
                    src={compound.image}
                    alt={`${compound.name} research vial`}
                    loading="lazy"
                    width={1024}
                    height={1024}
                    className="aspect-square w-full object-cover"
                  />
              <div className="flex flex-1 flex-col p-6">
                <h2 className="break-words text-lg uppercase">{compound.name}</h2>
                <p className="eyebrow mt-2 text-[0.7rem] text-muted-foreground">
                  Catalog # {compound.catalog} · {compound.category}
                </p>
                {publishedCoa ? (
                  <p className="mt-1 text-xs text-muted-foreground">{coaIdentifierValue(publishedCoa)}</p>
                ) : null}
                <p className="mt-3 text-lg text-primary">
                  {priceCents[compound.slug] ? formatUsd(priceCents[compound.slug] ?? 0) : "Price coming soon"}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {compound.summary}
                </p>
                <dl className="mt-4 divide-y divide-border/60 border-y border-border/60 text-xs">
                  {[
                    ["Strength / presentation", compound.presentation],
                    ["Purity", compound.purity],
                    ["CAS number", compound.casNumber],
                    ["Storage", compound.storage],
                  ].filter(([, v]) => Boolean(v)).map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[8rem_1fr] gap-3 py-2">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="min-w-0 break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
                {compound.notes.map((note) => (
                  <p key={note} className="mt-3 text-xs text-muted-foreground">{note}</p>
                ))}
                <p className="eyebrow mt-3 text-[0.65rem] text-primary">For laboratory research use only. Not for human or veterinary use.</p>
                <Link
                  to="/compounds/$slug"
                  params={{ slug: compound.slug }}
                  className="mt-6 inline-flex items-center gap-2 border-t border-border/60 pt-4 text-xs text-primary transition-opacity hover:opacity-80"
                >
                  View Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
            );
          })}
        </div>

        <p className="eyebrow mt-12 text-[0.7rem] leading-relaxed text-muted-foreground">
          For qualified laboratory research use only. Not for human or veterinary use.
        </p>
      </section>
    </>
  );
}
