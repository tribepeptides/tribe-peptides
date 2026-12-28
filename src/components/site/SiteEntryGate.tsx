import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import salmon from "@/assets/salmon-emblem.png";
import landscape from "@/assets/hero-lab.jpg";

const acceptanceKey = "tribe-site-entry-v1";

export function SiteEntryGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [researchConfirmed, setResearchConfirmed] = useState(false);
  const [disclaimerConfirmed, setDisclaimerConfirmed] = useState(false);

  useEffect(() => {
    try {
      setAccepted(sessionStorage.getItem(acceptanceKey) === "accepted");
    } catch {
      // Storage may be unavailable; acknowledgement still works for this visit.
    }
  }, []);

  function enterSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ageConfirmed || !researchConfirmed || !disclaimerConfirmed) return;
    try {
      sessionStorage.setItem(acceptanceKey, "accepted");
    } catch {
      // Continue without persistence when the browser blocks storage.
    }
    setAccepted(true);
  }

  return (
    <>
      {!accepted && (
        <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-background px-5 py-12 text-foreground sm:px-8">
          <img src={landscape} alt="" className="scene-image absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="entry-wash absolute inset-0 -z-10" />
          <div className="w-full max-w-lg">
            <img src={salmon} alt="Tribe Peptide Research salmon emblem" width={1024} height={1024} className="mx-auto h-20 w-20 object-contain" />
            <p className="mt-6 text-center text-xs font-semibold uppercase text-primary">Researcher access · 21+</p>
            <h1 className="mt-3 text-center font-display text-4xl leading-tight sm:text-5xl">Tribe Peptide Research</h1>
            <p className="mt-5 text-center text-base leading-relaxed text-muted-foreground">For qualified laboratory research use only.<br />Not for human or veterinary use.</p>

            <form onSubmit={enterSite} className="mt-9 space-y-6 border-t border-border pt-7">
              <label htmlFor="entry-age" className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed">
                <Checkbox id="entry-age" checked={ageConfirmed} onCheckedChange={(value) => setAgeConfirmed(value === true)} className="mt-1 h-5 w-5" />
                <span>I confirm that I am 21 years of age or older.</span>
              </label>
              <label htmlFor="entry-research" className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed">
                <Checkbox id="entry-research" checked={researchConfirmed} onCheckedChange={(value) => setResearchConfirmed(value === true)} className="mt-1 h-5 w-5" />
                <span>I agree to the research-use-only policy: all materials are for qualified laboratory research only, not for human or veterinary use.</span>
              </label>
              <label htmlFor="entry-disclaimer" className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed">
                <Checkbox id="entry-disclaimer" checked={disclaimerConfirmed} onCheckedChange={(value) => setDisclaimerConfirmed(value === true)} className="mt-1 h-5 w-5" />
                <span>I understand that peptides and related compounds sold here are not drugs, dietary supplements or cosmetics, are not approved by the FDA or any regulatory authority for human or veterinary use, and must not be used to diagnose, treat, cure or prevent any disease. I accept full responsibility for their lawful handling and use in my jurisdiction.</span>
              </label>
              <Button type="submit" disabled={!ageConfirmed || !researchConfirmed || !disclaimerConfirmed} className="h-12 w-full rounded-sm text-sm font-semibold">
                Enter site <ArrowRight aria-hidden="true" />
              </Button>
            </form>
            <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />Restricted to visitors aged 21 and over</p>
          </div>
        </main>
      )}
      <div hidden={!accepted}>{children}</div>
    </>
  );
}