import { z } from "zod";
import { countries, isCountry } from "./countries";

export const researcherTypes = ["laboratory", "institution", "independent"] as const;
export const reviewStatuses = ["pending", "approved", "rejected"] as const;

export type ResearcherType = (typeof researcherTypes)[number];
export type ReviewStatus = (typeof reviewStatuses)[number];

export const verificationInput = z
  .object({
    fullName: z.string().trim().min(1, "Enter your full name.").max(100),
    role: z.string().trim().min(1, "Enter your role.").max(100),
    researcherType: z.enum(researcherTypes),
    institution: z.string().trim().max(200),
    researchScope: z.string().trim().max(1000),
    contactEmail: z
      .string()
      .trim()
      .email("Enter the email address we should reach you at.")
      .max(255),
    country: z
      .string()
      .trim()
      .refine((value) => isCountry(value), {
        message: "Select the country where your work takes place.",
      }),
    confirm: z.literal("on"),
  })
  .refine((value) => value.researcherType === "independent" || value.institution.length > 0, {
    message: "Enter your institution or laboratory.",
    path: ["institution"],
  });

export function normalizeContactEmail(value: string) {
  return value.trim().toLowerCase();
}

export { countries };
