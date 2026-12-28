import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FlaskConical,
  FileText,
  ShieldCheck,
  Link2,
  Mountain,
} from "lucide-react";

import heroVial from "@/assets/vial-tb-500-hero.jpg";
import heroVialLeft from "@/assets/vial-bpc-157-hero.jpg";
import heroVialRight from "@/assets/vial-ipamorelin-hero.jpg";
import salmon from "@/assets/salmon-emblem.png";
import { compounds } from "@/lib/compounds";
import { TribalDivider } from "@/components/site/TribalDivider";

const trustMarks = [
  "Third-Party COA Verified",
  "Lot-Specific Testing",
  "Lyophilized Research Compounds",
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Tribe Peptide Research — Made for Transparency. Rooted in Discovery." },
      {
        name: "description",
        content:
          "High-quality research peptides and compounds with lot-specific documentation, for qualified laboratory research use only.",
      },
      {
        property: "og:title",
        content: "Tribe Peptide Research — Made for Transparency. Rooted in Discovery.",
      },
      {
        property: "og:description",
        content:
          "High-quality research peptides and compounds with lot-specific documentation, for qualified laboratory research use only.",
      },
    ],
  }),
  component: Home,
});

const pillars = [
  {
    icon: FlaskConical,
    title: "Analytical Testing",
    body: "Third-party and in-house testing for quality and purity.",
  },
  {
    icon: FileText,
    title: "Lot-Specific Documentation",
    body: "Each lot includes detailed COA and analytical results.",
  },
  {
    icon: ShieldCheck,
    title: "Transparency",
    body: "Clear specifications, full documentation, no hidden materials.",
  },
  {
    icon: Link2,
    title: "Batch Tracking",
    body: "Product specific lot numbers and COAs provided.",
  },
  {
    icon: Mountain,
    title: "Research Focused",
    body: "Materials for qualified researchers and institutions.",
  },
];

function Home() {
  return (
    <>
      <section className="hero-editorial relative isolate overflow-hidden">
        <div className="relative mx-auto grid max-w-7xl items-center gap-5 px-4 pt-6 pb-12 md:gap-8 md:px-8 md:py-16 lg:grid-cols-[minmax(22rem,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:py-20 xl:gap-10">
          <div className="relative z-10 order-last max-w-xl lg:order-first lg:max-w-none lg:pr-4">
            <p className="hero-eyebrow">
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              Independently Tested · Research Use Only
            </p>
            <h1 className="mt-6 max-w-xl text-[2.65rem] leading-[1.08] tracking-[-0.02em] text-foreground sm:text-5xl lg:text-[3.65rem] lg:leading-[1.06]">
              Made for Transparency.
              <br />
              Rooted in Discovery.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-[1.7] text-muted-foreground md:text-lg">
              Independent third-party COA verification and lot-specific purity records
              accompany every lyophilized research compound, for qualified laboratory
              research use only.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                to="/compounds"
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-3 text-sm font-semibold tracking-[0.04em] text-primary-foreground transition-opacity hover:opacity-90"
              >
                Browse the catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/coa"
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground/90 underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                COA Library
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="hero-trust">
              {trustMarks.map((mark) => (
                <li key={mark}>{mark}</li>
              ))}
            </ul>
          </div>

          <div className="hero-vial-stage hero-vial-trio relative order-first mx-auto w-full max-w-[36rem] lg:order-last lg:max-w-none">
            <img
              src={heroVialLeft}
              alt="BPC-157 10 mg research vial turned to show the salmon emblem and TRIBE mark"
              width={1024}
              height={1024}
              className="hero-vial hero-vial-left"
            />
            <img
              src={heroVial}
              alt="TB-500 10 mg research vial with the kraft label showing the compound name and strength"
              width={1024}
              height={1024}
              className="hero-vial hero-vial-center"
            />
            <img
              src={heroVialRight}
              alt="Ipamorelin research vial turned to show the compound name and strength on the right side of the kraft label"
              width={1024}
              height={1024}
              className="hero-vial hero-vial-right"
            />
          </div>
        </div>
      </section>

      <TribalDivider emblem />

      <section className="border-b border-border/70 surface-deep">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 md:px-8 lg:grid-cols-5">
          {pillars.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="tribal-card flex flex-col items-center border-border/60 px-2 pb-9 text-center lg:border-r lg:last:border-r-0"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40">
                <Icon className="h-5 w-5 text-primary" />
              </span>
              <h3 className="eyebrow mt-4 text-foreground">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <TribalDivider />

      <section className="bg-parchment text-parchment-foreground">
        <div className="mx-auto max-w-7xl gap-10 px-4 py-16 md:px-8 lg:grid lg:grid-cols-[260px_1fr]">
          <div>
            <div className="grid h-24 w-24 place-items-center rounded-full border border-primary/50 bg-primary/10">
              <img
                src={salmon}
                alt="Coast Salish style salmon emblem"
                loading="lazy"
                width={1024}
                height={1024}
                className="h-20 w-20 object-contain"
              />
            </div>
            <h2 className="mt-6 text-xl leading-snug tracking-[0.2em] uppercase">
              Tradition
              <br />
              Inspires
              <br />
              Discovery
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed opacity-80">
              The salmon represents resilience, precision and purpose — values that guide
              our commitment to quality, transparency and the advancement of research.
            </p>
          </div>

          <div className="mt-12 lg:mt-0">
            <div className="flex items-center gap-4">
              <span className="h-px flex-1 bg-parchment-foreground/20" />
              <p className="eyebrow">Featured Research Compounds</p>
              <span className="h-px flex-1 bg-parchment-foreground/20" />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {compounds.slice(0, 4).map((compound) => (
                <article
                  key={compound.slug}
                  className="tribal-card flex flex-col rounded-sm bg-card text-card-foreground shadow-[var(--shadow-elevated)]"
                >
                  <img
                    src={compound.image}
                    alt={`${compound.name} research vial`}
                    loading="lazy"
                    width={1024}
                    height={1024}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base tracking-[0.12em] uppercase">{compound.name}</h3>
                    <p className="eyebrow mt-2 text-[0.7rem] text-muted-foreground">
                      Catalog # {compound.catalog}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{compound.category}</p>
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
              ))}
            </div>

            <Link
              to="/compounds"
              className="mt-10 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.15em] uppercase"
            >
              View the full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <TribalDivider emblem />

      <section className="border-t border-border/70">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:px-8">
          <div>
            <p className="eyebrow text-primary">Researcher Access</p>
            <h2 className="mt-4 text-3xl leading-tight">
              Verified accounts for laboratories, institutions and independent researchers
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Ordering is limited to verified researchers. Submit your researcher
              details once and gain access to lot documentation, analytical results and
              batch tracking for every order you place.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                to="/researcher-verification"
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
              >
                Start verification
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/resources"
                className="inline-flex items-center gap-2 rounded-sm border border-border px-5 py-3 text-xs font-semibold tracking-[0.15em] uppercase text-foreground"
              >
                Research resources
              </Link>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-6 self-center">
            {[
              ["≥ 99%", "Minimum HPLC purity"],
              ["100%", "Lots shipped with a COA"],
              ["5 yrs", "Documentation retention"],
              ["24 h", "Verified order processing"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-sm border border-border/60 p-5">
                <dt className="font-display text-3xl text-primary">{value}</dt>
                <dd className="mt-2 text-xs text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
