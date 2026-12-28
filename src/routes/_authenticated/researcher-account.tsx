import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { PageHeader } from "@/components/site/PageHeader";
import { logoutAccount } from "@/lib/auth-client";
import { useAuthSession } from "@/lib/use-auth-session";

export const Route = createFileRoute("/_authenticated/researcher-account")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "My Researcher Account — Tribe Peptide Research" },
      { property: "og:description", content: "Your researcher account and checkout access." },
      { title: "My Researcher Account — Tribe Peptide Research" },
      { name: "description", content: "Your researcher account and checkout access." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherAccount,
});

function ResearcherAccount() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, ready } = useAuthSession();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await logoutAccount();
    navigate({ to: "/researcher-login", replace: true });
  }

  return (
    <>
      <PageHeader
        eyebrow="Researcher Account"
        title="Your researcher account"
        description="You're signed in. Browse compounds and continue to checkout whenever you're ready."
      />

      <section className="mx-auto max-w-3xl space-y-6 px-4 py-14 md:px-8">
        <dl className="grid gap-4 rounded-sm border border-border/60 bg-card p-6 sm:grid-cols-2">
          <div>
            <dt className="eyebrow text-muted-foreground">Name</dt>
            <dd className="mt-1 text-sm text-foreground">{ready ? user?.fullName || "—" : "Loading…"}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted-foreground">Researcher email</dt>
            <dd className="mt-1 text-sm text-foreground">{ready ? user?.email || "—" : "Loading…"}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/compounds"
            className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
          >
            Browse compounds
          </Link>
          <Link
            to="/checkout"
            className="rounded-sm border border-primary/50 px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary uppercase"
          >
            Checkout
          </Link>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="rounded-sm border border-border px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase"
          >
            Sign out
          </button>
        </div>
      </section>
    </>
  );
}
