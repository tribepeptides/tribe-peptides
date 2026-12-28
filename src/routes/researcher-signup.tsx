import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { AUTH_UNAVAILABLE_MESSAGE, isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { rememberAuthReturn } from "@/lib/auth-return";

export const Route = createFileRoute("/researcher-signup")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Create a Researcher Account — Tribe Peptide Research" },
      {
        name: "description",
        content:
          "Create a researcher account, then submit your verification details to order research compounds.",
      },
      { property: "og:title", content: "Create a Researcher Account — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Create a researcher account and submit verification to order research compounds.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherSignup,
});

function ResearcherSignup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    if (password.length < 8) {
      setError("Choose a password of at least 8 characters.");
      setBusy(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(AUTH_UNAVAILABLE_MESSAGE);
      setBusy(false);
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);

    if (signUpError) {
      setError("We couldn't create your account. This email may already be registered.");
      return;
    }

    if (!data.session) {
      setConfirmEmail(email);
      return;
    }
    navigate({ to: "/researcher-verification" });
  }

  async function handleGoogle() {
    setError("");
    setBusy(true);
    rememberAuthReturn("/researcher-verification");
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
        title="Create a researcher account"
        description="Your account holds your verification status. Once verified, you can order research compounds and view lot documentation."
      />

      <section className="mx-auto max-w-md px-4 py-14 md:px-8">
        {confirmEmail ? (
          <div className="rounded-sm border border-primary/40 bg-card p-6">
            <h2 className="font-display text-xl text-foreground">Check your email</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              We sent a confirmation link to <span className="text-foreground">{confirmEmail}</span>.
              Open it to activate your account, then sign in to submit your verification details.
            </p>
            <Link
              to="/researcher-login"
              className="mt-5 inline-block rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
            >
              Go to sign in
            </Link>
          </div>
        ) : (
          <>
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
              Already have an account?{" "}
              <Link to="/researcher-login" className="text-primary">
                Sign in
              </Link>
              .
            </p>
          </>
        )}
      </section>
    </>
  );
}
