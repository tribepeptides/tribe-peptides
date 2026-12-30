import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { orderingEnabled } from "@/lib/site-config";
import { formatUsd, priceCents } from "@/lib/prices";

import { getCompound, hasWhiteStudioImage } from "@/lib/compounds";
import { publishedCoaForSlug } from "@/lib/coas";

export const Route = createFileRoute("/compounds/$slug")({
  loader: ({ params }) => {
    const compound = getCompound(params.slug);
    if (!compound) throw notFound();
    return { compound };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Compound unavailable — Tribe Peptide Research" },
          { name: "description", content: "This Tribe Peptide Research catalog entry is unavailable." },
          { property: "og:title", content: "Compound unavailable — Tribe Peptide Research" },
          { property: "og:description", content: "This Tribe Peptide Research catalog entry is unavailable." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { compound } = loaderData;
    const description = `${compound.name} (catalog ${compound.catalog}) — ${compound.summary}`;
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { title: `${compound.name} — Tribe Peptide Research` },
        { name: "description", content: description },
        { property: "og:title", content: `${compound.name} — Tribe Peptide Research` },
        { property: "og:description", content: description },
        { property: "og:image", content: compound.image },
        { name: "twitter:image", content: compound.image },
      ],
    };
  },
  notFoundComponent: CompoundNotFound,
  component: CompoundDetail,
});

function CompoundNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center md:px-8">
      <h1 className="text-3xl">Compound not found</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        This catalog entry is unavailable or has been retired.
      </p>
      <Link to="/compounds" className="mt-8 inline-flex text-xs tracking-[0.15em] text-primary uppercase">
        Back to catalog
      </Link>
    </div>
  );
}

function CompoundDetail() {
  const { compound } = Route.useLoaderData();
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const publishedCoa = publishedCoaForSlug(compound.slug);

  const specs = [
    ["Catalog number", compound.catalog],
    ["Category", compound.category],
    ["Purity", compound.purity],
    ["Presentation", compound.presentation],
    ["CAS number", compound.casNumber],
    ["Storage", compound.storage],
  ].filter(([, value]) => Boolean(value));

  return (
    <article>
      <div className="border-b border-border/70 surface-deep">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:px-8 md:py-16">
          <div
            className={
              hasWhiteStudioImage(compound.slug)
                ? "vial-stage vial-stage-white relative aspect-square w-full overflow-hidden bg-white"
                : "vial-stage relative aspect-square w-full overflow-hidden"
            }
          >
            <img
              src={compound.image}
              alt={`${compound.name} vial photograph`}
              className={
                hasWhiteStudioImage(compound.slug)
                  ? "vial-stage-photo vial-stage-photo-white absolute inset-0 h-full w-full object-contain"
                  : "vial-stage-photo absolute inset-0 h-full w-full"
              }
              width={1024}
              height={1024}
            />
          </div>
          <div className="min-w-0">
            <Link
              to="/compounds"
              className="inline-flex items-center gap-2 text-xs tracking-[0.15em] text-primary uppercase"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All compounds
            </Link>
            <h1 className="mt-5 break-words text-3xl uppercase md:text-4xl">{compound.name}</h1>
            <p className="eyebrow mt-3 text-muted-foreground">
              Catalog # {compound.catalog} · {compound.category}
            </p>
            <p className="mt-4 text-xl text-primary">
              {priceCents[compound.slug] ? formatUsd(priceCents[compound.slug] ?? 0) : "Price coming soon"}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {compound.summary}
            </p>
            <dl className="mt-6 divide-y divide-border/60 border-y border-border/60">
              {specs.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 py-3 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-words text-sm">{value}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
              {compound.notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {publishedCoa ? (
                <>
                  <Link
                    to="/coa"
                    search={{ compound: compound.slug }}
                    hash={compound.slug}
                    className="inline-flex text-xs text-primary uppercase"
                  >
                    View published COA
                  </Link>
                  {publishedCoa.pdfUrl ? (
                    <a
                      href={publishedCoa.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex text-xs text-primary uppercase"
                    >
                      Open COA PDF
                    </a>
                  ) : null}
                </>
              ) : (
                <Link to="/coa" className="inline-flex text-xs text-primary uppercase">View Lot COAs</Link>
              )}
              <Link to="/quality-testing" className="inline-flex text-xs text-primary uppercase">How we test</Link>
            </div>
            <p className="eyebrow mt-8 leading-relaxed text-primary">
              For qualified laboratory research use only. Not for human or veterinary use.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {orderingEnabled ? (
                <>
                  <Button onClick={() => { cart.add(compound.slug); setAdded(true); }}><ShoppingBag />Add to cart</Button>
                  <Button asChild variant="outline"><Link to="/cart">View selection</Link></Button>
                </>
              ) : (
                <p className="eyebrow text-muted-foreground">Order requests are not open yet. Contact us with any questions.</p>
              )}
            </div>
            {added && <p role="status" className="mt-3 text-sm text-primary">Added to your selection.</p>}
            <p className="mt-3 text-xs text-muted-foreground">{priceCents[compound.slug] ? "Availability confirmed after review." : "Pricing and availability confirmed after review."}</p>
          </div>
        </div>
      </div>

    </article>
  );
}
