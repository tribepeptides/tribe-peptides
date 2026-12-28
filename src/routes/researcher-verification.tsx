import { createFileRoute, Link } from "@tanstack/react-router";

import { SignInToContinue } from "@/components/site/SignInToContinue";
import { useAuthSession } from "@/lib/use-auth-session";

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

function ResearcherVerification() {
  const { user, ready } = useAuthSession();

  return (
    <>
      <section className="mx-auto max-w-2xl px-4 py-14 md:px-8 md:py-16">
        {!ready ? (
          <p className="text-sm text-muted-foreground">Checking your researcher account…</p>
        ) : !user ? (
          <SignInToContinue
            copy="Verification details are stored against your researcher account, so you'll need to sign in or create an account first."
            redirectTo="/researcher-verification"
          />
        ) : (
          <div className="rounded-sm border border-primary/40 bg-card p-6">
            <h2 className="font-display text-xl text-foreground">You're signed in</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Signed in as {user.email}. You can browse compounds and continue to checkout with this researcher account.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/compounds"
                className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
              >
                Browse compounds
              </Link>
              <Link
                to="/checkout"
                className="rounded-sm border border-border px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
