import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms & Conditions — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Terms and conditions covering the sale and use of research compounds supplied by Tribe Peptide Research.",
      },
      { property: "og:title", content: "Terms & Conditions — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Terms covering the sale and use of research compounds supplied by Tribe Peptide Research.",
      },
    ],
  }),
  component: Terms,
});

const sections = [
  [
    "Research use only",
    "All materials are supplied strictly for qualified laboratory research use. They are not drugs, foods, cosmetics or medical devices, and must not be used for human or veterinary purposes. Purchasers accept full responsibility for lawful handling and use.",
  ],
  [
    "Eligibility",
    "Orders are accepted only from verified researchers, laboratories, institutions and businesses. We may request additional documentation and may decline or cancel any order at our discretion.",
  ],
  [
    "Orders and pricing",
    "Prices, specifications and availability may change without notice. An order is accepted only once we confirm it in writing. Errors in listing or pricing may be corrected before dispatch.",
  ],
  [
    "Documentation",
    "Certificates of analysis for each lot are available online in our COA Library. Analytical values describe the tested lot and are not a warranty of suitability for any particular study design.",
  ],
  [
    "Limitation of liability",
    "To the extent permitted by law, our liability for any claim is limited to the purchase price of the material supplied. We are not liable for indirect or consequential loss arising from use of the material.",
  ],
  [
    "Governing terms",
    "These terms, together with our privacy, shipping and verification policies, form the agreement between us. Continued use of the site constitutes acceptance of the current version.",
  ],
];

function Terms() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms & Conditions"
        description="These terms govern access to this site and the supply of research compounds to verified researchers."
      />
      <LegalBody sections={sections} />
    </>
  );
}

export function LegalBody({ sections }: { sections: string[][] }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 md:px-8">
      <div className="space-y-10">
        {sections.map(([title, body]) => (
          <article key={title}>
            <h2 className="text-xl tracking-[0.08em] uppercase">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </article>
        ))}
      </div>
      <p className="eyebrow mt-12 border-t border-border/60 pt-6 text-[0.7rem] text-muted-foreground">
        For qualified laboratory research use only. Not for human or veterinary use.
      </p>
    </section>
  );
}
