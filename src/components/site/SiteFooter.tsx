import { Link } from "@tanstack/react-router";
import { Mountain } from "lucide-react";

import salmon from "@/assets/salmon-emblem.png";
import { TribalDivider } from "@/components/site/TribalDivider";

const legal = [
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/researcher-verification", label: "Researcher Verification" },
  { to: "/shipping", label: "Shipping Policy" },
  { to: "/coa", label: "COA Library" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteFooter() {
  return (
    <footer className="tribal-etch border-t border-border/70 surface-deep">
      <TribalDivider emblem />
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={salmon}
              alt=""
              loading="lazy"
              width={1024}
              height={1024}
              className="h-10 w-10 object-contain"
            />
            <span className="leading-none">
              <span className="wordmark block text-lg text-foreground">Tribe</span>
              <span className="eyebrow block text-[0.65rem] text-primary">Peptide Research</span>
            </span>
          </Link>

          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legal.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-xs text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 text-muted-foreground">
            <Mountain className="h-6 w-6 text-primary/80" />
            <span className="eyebrow text-[0.7rem] leading-relaxed">
              Better science.
              <br />A stronger tomorrow.
            </span>
          </div>
        </div>

        <p className="eyebrow mt-8 border-t border-border/60 pt-6 text-center text-[0.7rem] text-muted-foreground">
          For qualified laboratory research use only. Not for human or veterinary use.
        </p>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tribe Peptide Research. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
