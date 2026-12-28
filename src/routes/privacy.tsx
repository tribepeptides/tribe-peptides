import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/PageHeader";
import { LegalBody } from "./terms";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Privacy Policy — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "How Tribe Peptide Research collects, uses and retains information from researchers and institutional customers.",
      },
      { property: "og:title", content: "Privacy Policy — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "How we collect, use and retain information from researchers and institutional customers.",
      },
    ],
  }),
  component: Privacy,
});

const sections = [
  [
    "Information we collect",
    "We collect the details you provide during verification and ordering: name, role, institution, institutional email, shipping address and the research scope you describe. We also collect basic technical data such as device and browser information when you use the site.",
  ],
  [
    "How we use it",
    "Information is used to verify eligibility, process and ship orders, issue lot documentation, respond to enquiries and meet record-keeping obligations.",
  ],
  [
    "Retention",
    "Verification and order records, including analytical documentation, are retained for a minimum of five years so that lots remain traceable.",
  ],
  [
    "Sharing",
    "We share information only with service providers that help us operate — such as shipping carriers and analytical laboratories — and where required by law. We do not sell personal information.",
  ],
  [
    "Your choices",
    "You may request access to, correction of, or deletion of your account information, subject to the record-keeping obligations described above.",
  ],
  [
    "Contact",
    "Privacy questions can be sent to the research team using the contact page, and we will respond during business hours.",
  ],
];

function Privacy() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="What we collect from researchers and institutions, why we keep it, and how long it stays on file."
      />
      <LegalBody sections={sections} />
    </>
  );
}
