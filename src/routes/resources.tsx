import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Research Resources — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Handling, storage and reconstitution guidance, documentation references and frequently asked questions for laboratory researchers.",
      },
      { property: "og:title", content: "Research Resources — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Handling, storage and reconstitution guidance plus documentation references for laboratory researchers.",
      },
    ],
  }),
  component: Resources,
});

const guides = [
  {
    title: "Storage & handling",
    body: "Keep lyophilized material at -20 °C in the original sealed vial, protected from light and moisture. Allow vials to reach room temperature before opening to limit condensation.",
  },
  {
    title: "Reconstitution",
    body: "Use an appropriate sterile diluent for your protocol, add it slowly against the vial wall, and swirl rather than shake. Record the concentration and date on the lot sheet.",
  },
  {
    title: "Documentation",
    body: "Each vial is labeled with its lot number. The certificate of analysis and third-party analytical summary are available online in our COA Library. Retain those records with your study files.",
  },
];

const faqs = [
  [
    "Who can order from Tribe Peptide Research?",
    "Ordering is restricted to verified researchers, laboratories and institutions. Verification is completed once and applies to future orders.",
  ],
  [
    "Are these compounds intended for human use?",
    "No. All materials are supplied strictly for qualified laboratory research use and are not for human or veterinary use.",
  ],
  [
    "How long are lot records kept?",
    "Analytical records and certificates are retained for a minimum of five years and can be reissued on request.",
  ],
  [
    "Can I request analysis beyond the standard panel?",
    "Yes. Additional analytical work can be quoted for institutional accounts — contact us with your requirements.",
  ],
];

function Resources() {
  return (
    <>
      <PageHeader
        eyebrow="Research Resources"
        title="Guidance for the bench"
        description="Practical references for receiving, storing and documenting research compounds in your laboratory."
      />

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {guides.map((guide) => (
            <article key={guide.title} className="rounded-sm border border-border/60 bg-card p-6">
              <h2 className="text-lg tracking-[0.1em] uppercase">{guide.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{guide.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 surface-deep">
        <div className="mx-auto max-w-4xl px-4 py-14 md:px-8">
          <p className="eyebrow text-primary">Frequently asked</p>
          <dl className="mt-8 divide-y divide-border/60 border-y border-border/60">
            {faqs.map(([question, answer]) => (
              <div key={question} className="py-6">
                <dt className="text-base text-foreground">{question}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
          <Link
            to="/contact"
            className="mt-10 inline-flex items-center gap-2 text-xs tracking-[0.15em] text-primary uppercase"
          >
            Ask a question
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
