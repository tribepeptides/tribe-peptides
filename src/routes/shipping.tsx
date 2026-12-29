import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/PageHeader";
import { LegalBody } from "./terms";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Shipping Policy — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Processing times, cold-chain packaging, batch tracking and delivery conditions for research compound shipments.",
      },
      { property: "og:title", content: "Shipping Policy — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Processing times, cold-chain packaging, batch tracking and delivery conditions for shipments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Shipping,
});

const sections = [
  [
    "Shipping rate",
    "$12.00 flat-rate shipping applies to all orders at checkout.",
  ],
  [
    "Processing",
    "Verified orders are typically prepared for dispatch within one business day. Orders awaiting verification are held until the account is approved.",
  ],
  [
    "Packaging",
    "Lyophilized material ships in sealed glass vials with protective packaging. Cold-chain packaging is used where the compound or destination requires it.",
  ],
  [
    "Batch tracking",
    "Each vial is labeled with its product-specific lot number. Certificates of analysis are available online in our COA Library.",
  ],
  [
    "Delivery and delays",
    "Transit times depend on carrier and destination. Customs inspection, weather and carrier backlogs can extend delivery; we will share tracking updates as they become available.",
  ],
  [
    "Receiving a shipment",
    "Inspect vials on arrival and report any damaged seal, broken glass or compromised packaging within five business days so we can arrange a replacement.",
  ],
  [
    "Restrictions",
    "We ship to verified researchers at residential, institutional or business addresses in destinations we are permitted to serve. A business address is not required. We cannot redirect a shipment once it has left our facility.",
  ],
];

function Shipping() {
  return (
    <>
      <PageHeader
        eyebrow="Policies"
        title="Shipping Policy"
        description="How research compounds are prepared, packaged, tracked and delivered to verified researchers."
      />
      <LegalBody sections={sections} />
    </>
  );
}
