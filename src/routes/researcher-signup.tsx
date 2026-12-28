import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { signupAccount } from "@/lib/auth-client";
import { redirectSearch, safeRedirectPath } from "@/lib/auth-redirect";

export const Route = createFileRoute("/researcher-signup")({
  validateSearch: (search: Record<string, unknown>) => redirectSearch(search["redirect"]),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Create a Researcher Account — Tribe Peptide Research" },
      {
        name: "description",
        content: "Create a researcher account, then continue to checkout for research compounds.",
      },
      { property: "og:title", content: "Create a Researcher Account — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Create a researcher account and continue to checkout.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherSignup,
});

function ResearcherSignup() {
  const { redirect } = Route.useSearch();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const loginSearch = redirectSearch(redirect);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get("fullName") ?? "");
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    if (password.length < 8) {
      setError("Choose a password of at least 8 characters.");
      setBusy(false);
      return;
    }

    try {
      await signupAccount(email, password, fullName);
      window.location.assign(safeRedirectPath(redirect, redirect ? "/checkout" : "/researcher-account"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't create your account. Please try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Researcher Access"
        title="Create a researcher account"
        description="Create an account to continue to checkout. Ordering is limited to research use only."
      />

      <section className="mx-auto max-w-md px-4 py-14 md:px-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-sm border border-border/60 bg-card p-6"
        >
          <label className="block">
            <span className="eyebrow text-muted-foreground">Full name</span>
            <input
              required
              name="fullName"
              autoComplete="name"
              maxLength={150}
              className="mt-2 w-full rounded-sm border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-muted-foreground">Researcher email</span>
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              className="mt-2 w-full rounded-sm border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-muted-foreground">Password</span>
            <input
              required
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              className="mt-2 w-full rounded-sm border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase disabled:opacity-60"
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/researcher-login" search={loginSearch} className="text-primary">
            Sign in
          </Link>
          .
        </p>
      </section>
    </>
  );
}
