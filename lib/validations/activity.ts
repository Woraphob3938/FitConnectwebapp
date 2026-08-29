import { z } from "zod";

/**
 * Route point: [lng, lat, epochMs] with hard geographic bounds.
 * Lat/lng ranges reject corrupt GPS fixes; timestamps must be plausible.
 */
const routePointSchema = z
  .tuple([
    z.number().min(-180).max(180), // lng
    z.number().min(-90).max(90), // lat
    z.number().int().min(0), // epoch ms
  ])
  .readonly();

export const createActivitySchema = z
  .object({
    type: z.enum(["walk", "run", "cycle"]),
    title: z.string().min(1).max(120).nullish(),
    note: z.string().max(2000).nullish(),
    route: z.array(routePointSchema).min(2).max(20_000),
    /** Optional trainer this session was done with — revalidated server-side. */
    trainerProfileId: z.number().int().positive().nullish(),
  })
  .refine(
    (v) => v.route.every((p, i) => i === 0 || p[2] >= v.route[i - 1][2]),
    { message: "Route timestamps must be non-decreasing" },
  );

export type CreateActivityInput = z.infer<typeof createActivitySchema>;

/** Max plausible GPS session: 20k points, 24h, 200 km. */
export const MAX_ROUTE_POINTS = 20_000;
export const MAX_DURATION_S = 24 * 60 * 60;
export const MAX_DISTANCE_M = 200_000;
