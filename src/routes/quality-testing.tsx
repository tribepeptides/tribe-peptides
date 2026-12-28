import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/quality-testing")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Quality & Testing — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Analytical testing, lot-specific certificates of analysis and batch tracking behind every Tribe Peptide Research compound.",
      },
      { property: "og:title", content: "Quality & Testing — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Analytical testing, lot documentation and batch tracking behind every research compound we supply.",
      },
    ],
  }),
  component: QualityTesting,
});

const steps = [
  {
    step: "01",
    title: "Synthesis controls",
    body: "Compounds are produced by solid-phase synthesis under documented process controls, with in-process checks recorded for each production run.",
  },
  {
    step: "02",
    title: "In-house screening",
    body: "Every lot is screened in-house for identity, appearance and peptide content before it is cleared for external analysis.",
  },
  {
    step: "03",
    title: "Third-party analysis",
    body: "Independent laboratories run HPLC purity and mass spectrometry identity confirmation. Results are attached to the lot record.",
  },
  {
    step: "04",
    title: "Release and tracking",
    body: "A lot-specific certificate of analysis is published online in our COA Library at release, and each shipment is traceable from production through delivery.",
  },
];

const tests = [
  ["HPLC", "Purity determination, reported to the nearest tenth of a percent."],
  ["Mass spectrometry", "Molecular weight confirmation against the expected sequence."],
  ["Water content", "Residual moisture assessment on lyophilized material."],
  ["Appearance", "Visual inspection of cake integrity, colour and vial seal."],
  ["Peptide content", "Quantification of net peptide per vial."],
  ["Sterility of packaging", "Verification of vial, stopper and crimp seal integrity."],
];

function QualityTesting() {
  return (
    <>
      <PageHeader
        eyebrow="Quality & Testing"
        title="Documented from synthesis to delivery"
        description="We publish what we measure. Each lot has its own analytical record available online so your laboratory can qualify the material before it enters a study."
      />

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((item) => (
            <div key={item.step} className="rounded-sm border border-border/60 bg-card p-6">
              <p className="font-display text-4xl text-primary">{item.step}</p>
              <h2 className="mt-4 text-lg tracking-[0.1em] uppercase">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 surface-deep">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8">
          <p className="eyebrow text-primary">Analytical panel</p>
          <h2 className="mt-4 text-3xl">What appears on a certificate of analysis</h2>
          <dl className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tests.map(([name, body]) => (
              <div key={name} className="border-l border-primary/40 pl-4">
                <dt className="eyebrow text-foreground">{name}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center md:px-8">
        <h2 className="text-3xl">Need a lot document?</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Verified researchers can request the certificate of analysis and third-party
          results for any lot number they hold.
        </p>
        <Link
          to="/contact"
          className="mt-8 inline-flex rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
        >
          Request documentation
        </Link>
      </section>
    </>
  );
}
