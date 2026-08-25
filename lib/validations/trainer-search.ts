import { z } from "zod";

/** Trainer discovery search/filter contract — GET params on /trainers. */
export const SORT_OPTIONS = [
  "rating",
  "price_asc",
  "price_desc",
  "newest",
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const trainerSearchSchema = z.object({
  /** Free-text search over trainer name / headline / bio. */
  q: z.string().trim().max(80).optional(),
  specialty: z.coerce.number().int().positive().optional(),
  city: z.string().trim().min(1).max(60).optional(),
  /** Satang minor units, matching the DB representation. */
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  /** Presence of "1" means verified-only. */
  verified: z
    .string()
    .refine((v) => v === "1", { message: "verified must be 1" })
    .optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  sort: z.enum(SORT_OPTIONS).default("rating"),
  page: z.coerce.number().int().min(1).default(1),
});

export type TrainerSearch = z.infer<typeof trainerSearchSchema>;

/**
 * Never fail a page because of hand-edited query strings — unknown/garbage
 * params degrade to defaults instead of a 500.
 */
export function parseTrainerSearch(
  input: Record<string, string | string[] | undefined>,
): TrainerSearch {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === "string" && value !== "") flat[key] = value;
    else if (Array.isArray(value) && typeof value[0] === "string")
      flat[key] = value[0];
  }
  const result = trainerSearchSchema.safeParse(flat);
  return result.success ? result.data : trainerSearchSchema.parse({});
}
