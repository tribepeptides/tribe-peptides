import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { AUTH_UNAVAILABLE_MESSAGE, isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { rememberAuthReturn } from "@/lib/auth-return";

export const Route = createFileRoute("/researcher-login")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Researcher Login — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Sign in to your verified researcher account to view lot documentation, analytical results and order history.",
      },
      { property: "og:title", content: "Researcher Login — Tribe Peptide Research" },
      {
        property: "og:description",
        content:
          "Sign in to your verified researcher account for lot documentation and order history.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherLogin,
});

function ResearcherLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    if (!isSupabaseConfigured()) {
      setError(AUTH_UNAVAILABLE_MESSAGE);
      setBusy(false);
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError("We couldn't sign you in. Check your email and password, or confirm your email first.");
      setBusy(false);
      return;
    }
    navigate({ to: "/researcher-account" });
  }

  async function handleGoogle() {
    setError("");
    setBusy(true);
    rememberAuthReturn("/researcher-account");
    if (!isSupabaseConfigured()) {
      setError(AUTH_UNAVAILABLE_MESSAGE);
      setBusy(false);
      return;
    }
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (oauthError) {
      setError("Google sign-in didn't complete. Please try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Researcher Access"
        title="Researcher Login"
        description="Verified laboratories, institutions and independent researchers can access lot documentation, analytical results and batch tracking."
      />

      <section className="mx-auto max-w-md px-4 py-14 md:px-8">
        {!isSupabaseConfigured() ? (
          <p className="mb-5 rounded-sm border border-border/60 bg-card p-4 text-sm text-muted-foreground">
            {AUTH_UNAVAILABLE_MESSAGE}
          </p>
        ) : null}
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

        <div className="mt-4">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="w-full rounded-sm border border-border bg-card px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase transition-colors hover:border-primary disabled:opacity-60"
          >
            Continue with Google
          </button>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          No account yet?{" "}
          <Link to="/researcher-signup" className="text-primary">
            Create a researcher account
          </Link>
          .
        </p>
      </section>
    </>
  );
}
