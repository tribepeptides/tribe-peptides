import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import {
  listResearcherApplications,
  reviewResearcherApplication,
  type ResearcherApplication,
} from "@/lib/researcher.functions";

export const Route = createFileRoute("/_authenticated/admin-researchers")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "Researcher Submissions — Tribe Peptide Research" },
      { property: "og:description", content: "Review researcher verification submissions." },
      { title: "Researcher Submissions — Tribe Peptide Research" },
      { name: "description", content: "Review researcher verification submissions." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminResearchers,
});

function AdminResearchers() {
  const queryClient = useQueryClient();
  const listApplications = useServerFn(listResearcherApplications);
  const review = useServerFn(reviewResearcherApplication);
  const [busyId, setBusyId] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["researcher-applications"],
    queryFn: () => listApplications(),
  });

  async function decide(userId: string, decision: "approved" | "rejected") {
    const note =
      decision === "rejected"
        ? (window.prompt("Reason for rejection (shown to the researcher):") ?? "").slice(0, 500)
        : "";
    if (decision === "rejected" && !note) return;
    setBusyId(userId);
    await review({ data: { userId, decision, note } });
    await queryClient.invalidateQueries({ queryKey: ["researcher-applications"] });
    setBusyId("");
  }

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-14 md:px-8">
        <p className="text-sm text-muted-foreground">Loading submissions…</p>
      </section>
    );
  }

  if (!data?.ok) {
    return (
      <>
        <PageHeader
          eyebrow="Administration"
          title="Administrator access required"
          description={data?.error ?? "This area is for account administrators."}
        />
        <section className="mx-auto max-w-5xl px-4 py-14 md:px-8" />
      </>
    );
  }

  const applications = data.applications;

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Researcher submissions"
        description="Review verification submissions and approve or reject researcher accounts."
      />

      <section className="mx-auto max-w-5xl space-y-4 px-4 py-14 md:px-8">
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No submissions yet.</p>
        ) : (
          applications.map((application: ResearcherApplication) => (
            <article
              key={application.userId}
              className="rounded-sm border border-border/60 bg-card p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg text-foreground">{application.fullName}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {application.contactEmail || application.email} · {application.role} ·{" "}
                    <span className="capitalize">{application.researcherType}</span>
                    {application.institution ? ` · ${application.institution}` : ""}
                    {application.country ? ` · ${application.country}` : ""}
                  </p>
                  {application.researchScope ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Scope: {application.researchScope}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-muted-foreground">
                    Status: <span className="capitalize text-foreground">{application.status}</span>
                    {application.submittedAt
                      ? ` · Submitted ${new Date(application.submittedAt).toLocaleDateString()}`
                      : ""}
                  </p>
                  {application.reviewNote ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Note: {application.reviewNote}
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === application.userId || application.status === "approved"}
                    onClick={() => decide(application.userId, "approved")}
                    className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold tracking-wide text-primary-foreground uppercase disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === application.userId || application.status === "rejected"}
                    onClick={() => decide(application.userId, "rejected")}
                    className="rounded-sm border border-destructive/50 px-4 py-2 text-xs font-semibold tracking-wide text-destructive uppercase disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </>
  );
}
