import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Clock } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Contact Tribe Peptide Research about catalog compounds, lot documentation, bulk quotations or researcher verification.",
      },
      { property: "og:title", content: "Contact — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Reach the Tribe Peptide Research team about compounds, lot documentation or verification.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent("Research enquiry");
    const body = encodeURIComponent(
      `Name: ${form.get("name")}\nOrganization: ${form.get("organization") || "Independent researcher"}\nEmail: ${form.get("email")}\n\n${form.get("message")}`,
    );
    window.location.href = `mailto:tribepeptides@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Talk to the research team"
        description="Questions about a catalog compound, a lot certificate or a research account? Send the details and we will respond during business hours."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-[1fr_320px] md:px-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="eyebrow text-muted-foreground">Full name</span>
              <input
                required
                name="name"
                className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-muted-foreground">Organization (optional)</span>
              <input
                name="organization"
                className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
          </div>
          <label className="block">
            <span className="eyebrow text-muted-foreground">Researcher email</span>
            <input
              required
              type="email"
              name="email"
              className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-muted-foreground">How can we help?</span>
            <textarea
              required
              name="message"
              rows={6}
              className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
          >
            Send enquiry
          </button>
          {sent ? (
            <p className="text-xs text-primary">
              Your email application should now be open with the message ready to send.
            </p>
          ) : null}
        </form>

        <aside className="space-y-6 text-sm text-muted-foreground">
          <div className="flex gap-3">
            <Mail className="mt-0.5 h-4 w-4 text-primary" />
            <span>tribepeptides@gmail.com</span>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-0.5 h-4 w-4 text-primary" />
            <span>Monday – Friday, 9:00 – 17:00</span>
          </div>
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-primary" />
            <span>Idaho, United States</span>
          </div>
          <p className="eyebrow border-t border-border/60 pt-6 text-[0.7rem] leading-relaxed">
            For qualified laboratory research use only. Not for human or veterinary use.
          </p>
        </aside>
      </section>
    </>
  );
}
