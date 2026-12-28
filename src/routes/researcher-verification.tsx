import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { useAuthSession } from "@/lib/use-auth-session";
import { countries } from "@/lib/countries";
import { getResearcherStatus, submitResearcherVerification } from "@/lib/researcher.functions";

export const Route = createFileRoute("/researcher-verification")({
  head: () => ({
    meta: [
      { title: "Researcher Verification — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Register as a laboratory, institutional or independent researcher before ordering research compounds.",
      },
      { property: "og:title", content: "Researcher Verification — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Register as a laboratory, institutional or independent researcher before ordering.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherVerification,
});

const requirements = [
  "A researcher email address where we can contact you.",
  "The country where your research work takes place.",
  "Your researcher type and, if applicable, the laboratory or institution placing orders.",
  "The name and role of the researcher responsible for the account.",
  "Confirmation that materials will be used for laboratory research only.",
];

function ResearcherVerification() {
  const navigate = useNavigate();
  const { session, ready } = useAuthSession();
  const fetchStatus = useServerFn(getResearcherStatus);
  const submit = useServerFn(submitResearcherVerification);

  const statusQuery = useQuery({
    queryKey: ["researcher-status"],
    queryFn: () => fetchStatus(),
    enabled: Boolean(session),
  });

  const [researcherType, setResearcherType] = useState("independent");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const access = statusQuery.data;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);

    const result = await submit({
      data: {
        fullName: String(form.get("name") ?? ""),
        role: String(form.get("role") ?? ""),
        researcherType: researcherType as "laboratory" | "institution" | "independent",
        institution: String(form.get("institution") ?? ""),
        researchScope: String(form.get("scope") ?? ""),
        contactEmail: String(form.get("contactEmail") ?? ""),
        country: String(form.get("country") ?? ""),
        confirm: form.get("confirm") === "on" ? ("on" as const) : ("" as never),
      },
    });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    await statusQuery.refetch();
    navigate({ to: "/researcher-account" });
  }

  return (
    <>
      <PageHeader
        eyebrow="Researcher Verification"
        title="Verification for qualified researchers"
        description="We supply research compounds only to verified laboratories, institutions and independent researchers. Verification is completed once and applies to all future orders."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-[1fr_320px] md:px-8">
        {!ready ? null : !session ? (
          <div className="rounded-sm border border-border/60 bg-card p-6">
            <h2 className="font-display text-xl text-foreground">Sign in to continue</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Verification details are stored against your researcher account, so you'll need to
              sign in or create an account first.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/researcher-login"
                className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
              >
                Sign in
              </Link>
              <Link
                to="/researcher-signup"
                className="rounded-sm border border-border px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase"
              >
                Create account
              </Link>
            </div>
          </div>
        ) : access?.status === "approved" ? (
          <div className="rounded-sm border border-primary/40 bg-card p-6">
            <h2 className="font-display text-xl text-foreground">You're verified</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your researcher verification is approved. You can review your details on your account
              page.
            </p>
            <Link
              to="/researcher-account"
              className="mt-5 inline-block rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
            >
              Go to my account
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {access?.status === "pending" ? (
              <p className="rounded-sm border border-border/60 bg-card p-4 text-sm text-muted-foreground">
                You have a submission under review. Sending this form again replaces it with the
                updated details.
              </p>
            ) : null}
            {access?.status === "rejected" ? (
              <p className="rounded-sm border border-destructive/50 bg-card p-4 text-sm text-muted-foreground">
                Your previous submission wasn't approved{access.reviewNote ? `: ${access.reviewNote}` : "."}{" "}
                You can update your details and submit again.
              </p>
            ) : null}
            <label className="block">
              <span className="eyebrow text-muted-foreground">Researcher type</span>
              <select
                name="type"
                value={researcherType}
                onChange={(event) => setResearcherType(event.target.value)}
                className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              >
                <option value="independent">Independent researcher</option>
                <option value="laboratory">Laboratory researcher</option>
                <option value="institution">Institutional researcher</option>
              </select>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow text-muted-foreground">Full name</span>
                <input
                  required
                  name="name"
                  maxLength={100}
                  defaultValue={access?.fullName ?? ""}
                  className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-muted-foreground">Role</span>
                <input
                  required
                  name="role"
                  maxLength={100}
                  defaultValue={access?.role ?? ""}
                  className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow text-muted-foreground">Researcher email</span>
                <input
                  required
                  type="email"
                  name="contactEmail"
                  maxLength={255}
                  autoComplete="email"
                  defaultValue={access?.contactEmail || session.user.email || ""}
                  className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
              <label className="block">
                <span className="eyebrow text-muted-foreground">Country</span>
                <select
                  required
                  name="country"
                  defaultValue={access?.country ?? ""}
                  className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">Select country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="eyebrow text-muted-foreground">
                Institution or laboratory{researcherType === "independent" ? " (optional)" : ""}
              </span>
              <input
                required={researcherType !== "independent"}
                name="institution"
                maxLength={200}
                defaultValue={access?.institution ?? ""}
                className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-muted-foreground">Intended research scope (optional)</span>
              <textarea
                name="scope"
                maxLength={1000}
                rows={5}
                defaultValue={access?.researchScope ?? ""}
                className="mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
            <label className="flex items-start gap-3 text-xs text-muted-foreground">
              <input required type="checkbox" name="confirm" className="mt-1" />
              <span>
                I confirm these materials will be used for qualified laboratory research only, and
                not for human or veterinary use.
              </span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase disabled:opacity-60"
            >
              {busy ? "Submitting…" : "Submit for verification"}
            </button>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>
        )}

        <aside className="rounded-sm border border-border/60 bg-card p-6">
          <h2 className="eyebrow text-primary">What we need</h2>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
            {requirements.map((item) => (
              <li key={item} className="border-l border-primary/40 pl-4">
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </>
  );
}
