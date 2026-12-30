import vialBpc157 from "@/assets/vial-bpc-157-big.jpg";
import vialTb500 from "@/assets/vial-tb-500-big.jpg";
import vialIpamorelin from "@/assets/vial-ipamorelin-big.jpg";
import vialGhkCu from "@/assets/vial-ghk-cu-big.jpg";
import vialSemax from "@/assets/vial-semax-big.jpg";
import vialKlow from "@/assets/vial-klow-big.jpg";
import vialGlow from "@/assets/vial-glow-big.jpg";
import vialT2 from "@/assets/vial-t2-big.jpg";
import vialR3 from "@/assets/vial-r3-big.jpg";
import vialNad from "@/assets/vial-nad-big.jpg";
import vialMotsC from "@/assets/vial-mots-c-big.jpg";
import vialTesamorelin from "@/assets/vial-tesamorelin-big.jpg";
import vialBpcTb from "@/assets/vial-bpc-157-tb-500-big.jpg";
import vialGlutathione from "@/assets/vial-glutathione-big.jpg";
import vialDsip from "@/assets/vial-dsip-big.jpg";
import vialSermorelin from "@/assets/vial-sermorelin-big.jpg";
import vialWater from "@/assets/vial-water-big.jpg";
import vialCerebrolysin from "@/assets/vial-cerebrolysin-big.jpg";
import vialEpitalon from "@/assets/vial-epitalon-big.jpg";
import vialSelank from "@/assets/vial-selank-big.jpg";
import vialPt141 from "@/assets/vial-pt-141-big.jpg";
import vialVip from "@/assets/vial-vip-big.jpg";
import vialCjcIpamorelin from "@/assets/vial-cjc-ipamorelin-big.jpg";
import vial5Amino1mq from "@/assets/vial-5-amino-1mq-big.jpg";
import vialKpv from "@/assets/vial-kpv-big.jpg";
import vialOxytocin from "@/assets/vial-oxytocin-big.jpg";
import vialPinealon from "@/assets/vial-pinealon-big.jpg";
import { catalogAdditions } from "./catalog-additions";

export type Compound = {
  slug: string;
  name: string;
  catalog: string;
  image: string;
  category: string;
  summary: string;
  purity: string;
  presentation: string;
  storage: string;
  molecularWeight: string;
  casNumber: string;
  notes: string[];
};

const additionalImages: Record<string, string> = {
  klow: vialKlow,
  glow: vialGlow,
  t2: vialT2,
  r3: vialR3,
  nad: vialNad,
  "mots-c": vialMotsC,
  tesamorelin: vialTesamorelin,
  "bpc-157-tb-500": vialBpcTb,
  glutathione: vialGlutathione,
  dsip: vialDsip,
  sermorelin: vialSermorelin,
  water: vialWater,
  cerebrolysin: vialCerebrolysin,
  epitalon: vialEpitalon,
  selank: vialSelank,
  "pt-141": vialPt141,
  vip: vialVip,
  "cjc-ipamorelin": vialCjcIpamorelin,
  "5-amino-1mq": vial5Amino1mq,
  kpv: vialKpv,
  oxytocin: vialOxytocin,
  pinealon: vialPinealon,
};

export const compounds: Compound[] = [
  {
    slug: "bpc-157",
    image: vialBpc157,
    name: "BPC-157",
    catalog: "TRB-001",
    category: "Peptide",
    summary:
      "Synthetic pentadecapeptide studied in laboratory models of tissue repair signalling.",
    purity: "≥ 99% (HPLC)",
    presentation: "10 mg lyophilized powder, sealed glass vial",
    storage: "Store at -20 °C, protect from light and moisture",
    molecularWeight: "1419.5 g/mol",
    casNumber: "137525-51-0",
    notes: [
      "Lot-specific certificates of analysis are available online in our COA Library.",
      "Third-party HPLC and mass spectrometry results available on request.",
    ],
  },
  {
    slug: "tb-500",
    image: vialTb500,
    name: "TB-500",
    catalog: "TRB-002",
    category: "Peptide",
    summary:
      "Synthetic fragment of thymosin beta-4 used in in-vitro cellular migration research.",
    purity: "≥ 99% (HPLC)",
    presentation: "10 mg lyophilized powder, sealed glass vial",
    storage: "Store at -20 °C, protect from light and moisture",
    molecularWeight: "4963.4 g/mol",
    casNumber: "77591-33-4",
    notes: [
      "Manufactured under documented solid-phase synthesis controls.",
      "Reconstitution guidance is available in the lot documentation on our site.",
    ],
  },
  {
    slug: "ipamorelin",
    image: vialIpamorelin,
    name: "Ipamorelin",
    catalog: "TRB-004",
    category: "Peptide",
    summary:
      "Selective pentapeptide secretagogue studied in receptor-binding and signalling assays.",
    purity: "≥ 99% (HPLC)",
    presentation: "10 mg lyophilized powder, sealed glass vial",
    storage: "Store at -20 °C, protect from light and moisture",
    molecularWeight: "711.9 g/mol",
    casNumber: "170851-70-4",
    notes: [
      "Analytical data sheet issued per production lot.",
      "Available for qualified institutional accounts only.",
    ],
  },
  {
    slug: "ghk-cu",
    image: vialGhkCu,
    name: "GHK-Cu",
    catalog: "TRB-005",
    category: "Copper Peptide",
    summary:
      "Copper tripeptide complex used in extracellular matrix and fibroblast research models.",
    purity: "≥ 99% (HPLC)",
    presentation: "100 mg lyophilized powder, sealed glass vial",
    storage: "Store at -20 °C, protect from light and moisture",
    molecularWeight: "403.9 g/mol",
    casNumber: "89030-95-5",
    notes: [
      "Copper content verified per lot.",
      "Handle with standard laboratory personal protective equipment.",
    ],
  },
  {
    slug: "semax",
    image: vialSemax,
    name: "Semax",
    catalog: "TRB-006",
    category: "Peptide",
    summary:
      "Heptapeptide ACTH fragment analogue studied in neurochemical laboratory research.",
    purity: "≥ 99% (HPLC)",
    presentation: "10 mg lyophilized powder, sealed glass vial",
    storage: "Store at -20 °C, protect from light and moisture",
    molecularWeight: "813.9 g/mol",
    casNumber: "80714-61-0",
    notes: [
      "Identity confirmed by mass spectrometry.",
      "Documentation retained for a minimum of five years.",
    ],
  },
  ...catalogAdditions.map((product, index): Compound => {
    const image = additionalImages[product.slug];
    if (!image) throw new Error(`Missing catalog image for ${product.slug}`);
    return {
    slug: product.slug,
    name: product.name,
    catalog: `TRB-${String(index + 7).padStart(3, "0")}`,
    image,
    category: product.category,
    summary: `${product.name}${product.strength ? ` — ${product.strength}` : ""}. For laboratory research use only.`,
    purity: "",
    presentation:
      product.presentation ??
      (product.strength ? `${product.strength}, sealed glass vial` : "Sealed glass vial"),
    storage: "",
    molecularWeight: "",
    casNumber: "",
    notes: ["Lot-specific certificates of analysis are available online in our COA Library."],
    };
  }),
];

export const getCompound = (slug: string) =>
  compounds.find((compound) => compound.slug === slug);

// Products using Levi's white-background studio photographs.
const whiteStudioSlugs = new Set([
  "bpc-157",
  "tb-500",
  "cjc-1295-no-dac",
  "ipamorelin",
  "ghk-cu",
  "semax",
  "klow",
  "glow",
  "t2",
  "r3",
  "nad",
  "mots-c",
  "tesamorelin",
  "bpc-157-tb-500",
  "glutathione",
  "dsip",
  "sermorelin",
  "water",
  "cerebrolysin",
  "selank",
  "pt-141",
  "vip",
  "cjc-ipamorelin",
  "5-amino-1mq",
  "kpv",
  "oxytocin",
  "pinealon",
  "epitalon",
]);

export const hasWhiteStudioImage = (slug: string) => whiteStudioSlugs.has(slug);
