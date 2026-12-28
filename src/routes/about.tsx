import { createFileRoute, Link } from "@tanstack/react-router";

import salmon from "@/assets/salmon-emblem.png";
import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "About — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Tribe Peptide Research supplies documented research compounds to qualified laboratories, guided by resilience, precision and purpose.",
      },
      { property: "og:title", content: "About — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Documented research compounds for qualified laboratories, guided by resilience, precision and purpose.",
      },
    ],
  }),
  component: About,
});

const values = [
  ["Resilience", "We build processes that hold up to scrutiny, audit and repetition."],
  ["Precision", "Specifications are measured, recorded and published per lot."],
  ["Purpose", "Materials are supplied only where qualified research is the intent."],
];

function About() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Tradition inspires discovery"
        description="Tribe Peptide Research supplies research peptides and compounds to laboratories that need documentation as reliable as the material itself."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-[1fr_320px] md:px-8">
        <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            We were founded around a simple observation: researchers spend too much time
            questioning the material in front of them. Purity claims without data, missing
            lot records and unclear sourcing all slow down serious work.
          </p>
          <p>
            Our answer is documentation-first supply. Each compound is produced under
            controlled synthesis, screened in-house, verified by independent laboratories
            and released with a lot-specific certificate of analysis. Batch records follow
            each shipment from production to delivery.
          </p>
          <p>
            The salmon in our mark comes from Pacific Northwest tradition — a symbol of
            resilience, precision and purpose. It reflects how we work: upstream, patient
            and exact.
          </p>
          <p>
            Every material we list is intended for qualified laboratory research use only.
            We verify the researchers and institutions we serve, and we decline orders that
            fall outside that scope.
          </p>
        </div>

        <aside className="tribal-frame p-6">
          <img
            src={salmon}
            alt="Coast Salish style salmon emblem"
            loading="lazy"
            width={1024}
            height={1024}
            className="h-32 w-32 object-contain"
          />
          <dl className="mt-8 space-y-6">
            {values.map(([name, body]) => (
              <div key={name} className="border-l border-primary/40 pl-4">
                <dt className="eyebrow text-foreground">{name}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
          <Link
            to="/quality-testing"
            className="mt-8 inline-flex text-xs tracking-[0.15em] text-primary uppercase"
          >
            See our testing process
          </Link>
        </aside>
      </section>
    </>
  );
}
