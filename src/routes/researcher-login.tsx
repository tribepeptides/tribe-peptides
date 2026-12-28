import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { loginAccount } from "@/lib/auth-client";
import { redirectSearch, safeRedirectPath } from "@/lib/auth-redirect";

export const Route = createFileRoute("/researcher-login")({
  validateSearch: (search: Record<string, unknown>) => redirectSearch(search["redirect"]),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Researcher Login — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Sign in to your researcher account to continue to checkout, lot documentation, and order history.",
      },
      { property: "og:title", content: "Researcher Login — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Sign in to your researcher account to continue to checkout.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherLogin,
});

function ResearcherLogin() {
  const { redirect } = Route.useSearch();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signupSearch = redirectSearch(redirect);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    try {
      await loginAccount(email, password);
      window.location.assign(safeRedirectPath(redirect));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't sign you in. Check your email and password.");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Researcher Access"
        title="Researcher Login"
        description="Sign in with your researcher account to continue to checkout."
      />

      <section className="mx-auto max-w-md px-4 py-14 md:px-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-sm border border-border/60 bg-card p-6"
        >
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
              autoComplete="current-password"
              className="mt-2 w-full rounded-sm border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          No account yet?{" "}
          <Link to="/researcher-signup" search={signupSearch} className="text-primary">
            Create a researcher account
          </Link>
          .
        </p>
      </section>
    </>
  );
}
