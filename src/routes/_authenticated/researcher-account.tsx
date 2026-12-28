import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PageHeader } from "@/components/site/PageHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getResearcherStatus } from "@/lib/researcher.functions";

export const Route = createFileRoute("/_authenticated/researcher-account")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "My Researcher Account — Tribe Peptide Research" },
      { property: "og:description", content: "Your researcher account and verification status." },
      { title: "My Researcher Account — Tribe Peptide Research" },
      { name: "description", content: "Your researcher account and verification status." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResearcherAccount,
});

type StatusKey = "not_submitted" | "pending" | "approved" | "rejected";

const statusCopy: Record<StatusKey, { title: string; body: string }> = {
  not_submitted: {
    title: "Verification not submitted",
    body: "Submit your verification details so we can review your account. Verification is completed once and applies to all future orders.",
  },
  pending: {
    title: "Verification under review",
    body: "We've received your details and are reviewing them. This usually takes a few business days.",
  },
  approved: {
    title: "Verified researcher",
    body: "Your account is verified. Lot documentation and ordering are available to you.",
  },
  rejected: {
    title: "Verification not approved",
    body: "Your submission wasn't approved. You can update your details and submit again.",
  },
};

function ResearcherAccount() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchStatus = useServerFn(getResearcherStatus);

  const { data: access } = useQuery({
    queryKey: ["researcher-status"],
    queryFn: () => fetchStatus(),
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/researcher-login", replace: true });
  }

  const status: StatusKey =
    access?.status === "pending" || access?.status === "approved" || access?.status === "rejected"
      ? access.status
      : "not_submitted";
  const copy = statusCopy[status];

  return (
    <>
      <PageHeader
        eyebrow="Researcher Account"
        title={copy.title}
        description={copy.body}
      />

      <section className="mx-auto max-w-3xl space-y-6 px-4 py-14 md:px-8">
        {access && status !== "not_submitted" ? (
          <dl className="grid gap-4 rounded-sm border border-border/60 bg-card p-6 sm:grid-cols-2">
            <div>
              <dt className="eyebrow text-muted-foreground">Name</dt>
              <dd className="mt-1 text-sm text-foreground">{access.fullName}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Researcher email</dt>
              <dd className="mt-1 text-sm text-foreground">
                {access.contactEmail || access.email}
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Country</dt>
              <dd className="mt-1 text-sm text-foreground">{access.country || "Not provided"}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Researcher type</dt>
              <dd className="mt-1 text-sm text-foreground capitalize">{access.researcherType}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted-foreground">Institution</dt>
              <dd className="mt-1 text-sm text-foreground">
                {access.institution || "Independent researcher"}
              </dd>
            </div>
            {access.researchScope ? (
              <div className="sm:col-span-2">
                <dt className="eyebrow text-muted-foreground">Research scope</dt>
                <dd className="mt-1 text-sm text-foreground">{access.researchScope}</dd>
              </div>
            ) : null}
            {status === "rejected" && access.reviewNote ? (
              <div className="sm:col-span-2">
                <dt className="eyebrow text-muted-foreground">Review note</dt>
                <dd className="mt-1 text-sm text-destructive">{access.reviewNote}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        <div className="flex flex-wrap gap-3">
          {status !== "approved" ? (
            <Link
              to="/researcher-verification"
              className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
            >
              {status === "not_submitted" ? "Start verification" : "Update verification details"}
            </Link>
          ) : null}
          {access?.isAdmin ? (
            <Button asChild variant="outline">
              <Link to="/owner-dashboard">Owner dashboard</Link>
            </Button>
          ) : null}
          {access?.isAdmin ? (
            <Link
              to="/admin-researchers"
              className="rounded-sm border border-primary/50 px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary uppercase"
            >
              Review submissions
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-sm border border-border px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase"
          >
            Sign out
          </button>
        </div>
      </section>
    </>
  );
}
