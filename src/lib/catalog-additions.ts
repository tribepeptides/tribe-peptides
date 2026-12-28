// Only owner-confirmed product strengths are published. Unknown specifications stay empty.
export type CatalogAddition = {
  slug: string;
  name: string;
  strength: string;
  category: string;
  presentation?: string;
};

export const catalogAdditions: CatalogAddition[] = [
  { slug: "klow", name: "Klow", strength: "80 mg", category: "Research Compound" },
  { slug: "glow", name: "Glow", strength: "70 mg", category: "Research Compound" },
  { slug: "t2", name: "GLP-2 / T", strength: "30 mg", category: "Research Compound" },
  { slug: "r3", name: "GLP-3 / R", strength: "30 mg", category: "Research Compound" },
  {
    slug: "nad",
    name: "NAD",
    strength: "1000 mg",
    category: "Research Compound",
    presentation: "1000 mg, sealed 5 mL amber glass vial",
  },
  { slug: "mots-c", name: "MOTS-c", strength: "40 mg", category: "Peptide" },
  { slug: "tesamorelin", name: "Tesamorelin", strength: "10 mg", category: "Peptide" },
  {
    slug: "bpc-157-tb-500",
    name: "Wolverine",
    strength: "BPC-157 / TB-500 20mg",
    category: "Peptide Blend",
  },
  { slug: "glutathione", name: "Glutathione", strength: "1500 mg", category: "Research Compound" },
  { slug: "dsip", name: "DSIP", strength: "10 mg", category: "Peptide" },
  { slug: "sermorelin", name: "Sermorelin", strength: "10 mg", category: "Peptide" },
  { slug: "water", name: "Water", strength: "3 ml", category: "Research Supply" },
  { slug: "cerebrolysin", name: "Cerebrolysin", strength: "60 mg", category: "Peptide" },
  { slug: "epitalon", name: "Epitalon", strength: "10 mg", category: "Peptide" },
  { slug: "selank", name: "Selank", strength: "10 mg", category: "Peptide" },
  { slug: "pt-141", name: "PT-141", strength: "10 mg", category: "Peptide" },
  { slug: "vip", name: "VIP", strength: "10 mg", category: "Peptide" },
  {
    slug: "cjc-ipamorelin",
    name: "CJC / Ipamorelin",
    strength: "10 mg",
    category: "Peptide Blend",
  },
  { slug: "5-amino-1mq", name: "5-Amino-1MQ", strength: "50 mg", category: "Research Compound" },
  { slug: "kpv", name: "KPV", strength: "10 mg", category: "Peptide" },
  { slug: "oxytocin", name: "Oxytocin", strength: "10 mg", category: "Peptide" },
  { slug: "pinealon", name: "Pinealon", strength: "10 mg", category: "Peptide" },
];
