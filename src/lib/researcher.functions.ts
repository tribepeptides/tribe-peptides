import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  researcherTypes,
  reviewStatuses,
  verificationInput,
  normalizeContactEmail,
  type ResearcherType,
  type ReviewStatus,
} from "@/lib/researcher-rules";

export type { ResearcherType, ReviewStatus };

export type ResearcherAccess = {
  status: ReviewStatus | "not_submitted";
  email: string;
  contactEmail: string;
  country: string;
  fullName: string;
  role: string;
  researcherType: ResearcherType;
  institution: string;
  researchScope: string;
  reviewNote: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  isAdmin: boolean;
};

export type ResearcherApplication = ResearcherAccess & { userId: string };

type ProfileRow = {
  user_id: string;
  email: string;
  contact_email: string;
  country: string;
  full_name: string;
  role: string;
  researcher_type: string;
  institution: string;
  research_scope: string;
  status: string;
  review_note: string;
  created_at: string | null;
  reviewed_at: string | null;
};

const profileColumns =
  "user_id, email, contact_email, country, full_name, role, researcher_type, institution, research_scope, status, review_note, created_at, reviewed_at";

const reviewInput = z.object({
  userId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  note: z.string().trim().max(500),
});

function asType(value: string): ResearcherType {
  return (researcherTypes as readonly string[]).includes(value)
    ? (value as ResearcherType)
    : "laboratory";
}

function asStatus(value: string): ReviewStatus {
  return (reviewStatuses as readonly string[]).includes(value)
    ? (value as ReviewStatus)
    : "pending";
}

function toAccess(row: ProfileRow, isAdmin: boolean): ResearcherAccess {
  return {
    status: asStatus(row.status),
    email: row.email,
    contactEmail: row.contact_email,
    country: row.country,
    fullName: row.full_name,
    role: row.role,
    researcherType: asType(row.researcher_type),
    institution: row.institution,
    researchScope: row.research_scope,
    reviewNote: row.review_note,
    submittedAt: row.created_at,
    reviewedAt: row.reviewed_at,
    isAdmin,
  };
}

function emptyAccess(isAdmin: boolean): ResearcherAccess {
  return {
    status: "not_submitted",
    email: "",
    contactEmail: "",
    country: "",
    fullName: "",
    role: "",
    researcherType: "laboratory",
    institution: "",
    researchScope: "",
    reviewNote: "",
    submittedAt: null,
    reviewedAt: null,
    isAdmin,
  };
}

function emailFromClaims(claims: unknown): string {
  const value = (claims as { email?: unknown } | null)?.email;
  return typeof value === "string" ? value : "";
}

export const getResearcherStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const [profileResult, adminResult] = await Promise.all([
      supabase.from("profiles").select(profileColumns).eq("user_id", userId).maybeSingle(),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);
    const isAdmin = adminResult.data === true;

    if (profileResult.error || !profileResult.data) {
      return emptyAccess(isAdmin);
    }

    return toAccess(profileResult.data as unknown as ProfileRow, isAdmin);
  });

export const submitResearcherVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => verificationInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const existing = await supabase
      .from("profiles")
      .select("status")
      .eq("user_id", userId)
      .maybeSingle();

    if (existing.error) {
      return { ok: false, error: "We could not load your submission. Please try again." };
    }
    if ((existing.data as unknown as { status: string } | null)?.status === "approved") {
      return { ok: false, error: "Your verification is already approved." };
    }

    const now = new Date().toISOString();
    const result = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          email: emailFromClaims(context.claims),
          contact_email: normalizeContactEmail(data.contactEmail),
          country: data.country,
          full_name: data.fullName,
          role: data.role,
          researcher_type: data.researcherType,
          institution: data.institution,
          research_scope: data.researchScope,
          status: "pending",
          review_note: "",
          reviewed_at: null,
          reviewed_by: null,
          updated_at: now,
        },
        { onConflict: "user_id" },
      );

    if (result.error) {
      return { ok: false, error: "We could not save your details. Please try again." };
    }

    return { ok: true, status: "pending" as const };
  });

export const listResearcherApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const adminResult = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });

    if (adminResult.data !== true) {
      return {
        ok: false,
        error: "This area is for account administrators.",
        applications: [] as ResearcherApplication[],
      };
    }

    const result = await supabase
      .from("profiles")
      .select(profileColumns)
      .order("created_at", { ascending: false })
      .limit(200);

    if (result.error) {
      return {
        ok: false,
        error: "We could not load submissions.",
        applications: [] as ResearcherApplication[],
      };
    }

    const rows = (result.data ?? []) as unknown as ProfileRow[];
    return {
      ok: true,
      error: "",
      applications: rows.map((row) => ({ ...toAccess(row, true), userId: row.user_id })),
    };
  });

export const reviewResearcherApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const adminResult = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });

    if (adminResult.data !== true) {
      return { ok: false, error: "This area is for account administrators." };
    }

    const now = new Date().toISOString();
    const result = await supabase
      .from("profiles")
      .update({
        status: data.decision,
        review_note: data.note,
        reviewed_at: now,
        reviewed_by: userId,
        updated_at: now,
      })
      .eq("user_id", data.userId);

    if (result.error) {
      return { ok: false, error: "We could not record that decision. Please try again." };
    }

    return { ok: true };
  });
