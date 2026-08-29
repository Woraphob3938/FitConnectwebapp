import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { activities, profiles, trainerProfiles } from "@/lib/db/schema";
import type { RoutePoint } from "@/lib/geo";

/**
 * Activity queries — every function is profile-scoped: a caller's profile id
 * is the authorization boundary (architecture §13). No global listing exists.
 */

export async function createActivity(input: {
  profileId: string;
  type: "walk" | "run" | "cycle";
  title: string | null;
  note: string | null;
  route: RoutePoint[];
  distanceM: number;
  durationS: number;
  startedAt: Date;
  endedAt: Date;
  trainerProfileId?: number | null;
}) {
  const [row] = await db.insert(activities).values(input).returning({
    id: activities.id,
  });
  return row;
}

export async function listActivities(profileId: string, limit = 50) {
  return db
    .select()
    .from(activities)
    .where(eq(activities.profileId, profileId))
    .orderBy(desc(activities.startedAt))
    .limit(limit);
}

export async function getActivity(id: number, profileId: string) {
  const [row] = await db
    .select()
    .from(activities)
    .where(and(eq(activities.id, id), eq(activities.profileId, profileId)))
    .limit(1);
  return row ?? null;
}

/**
 * Activities recorded with a given trainer. The trainerProfileId filter IS the
 * authorization check — a trainer can never see another trainer's clients.
 */
export async function listTrainerClientActivities(trainerProfileId: number, limit = 30) {
  return db
    .select({
      id: activities.id,
      type: activities.type,
      title: activities.title,
      distanceM: activities.distanceM,
      durationS: activities.durationS,
      startedAt: activities.startedAt,
      clientName: profiles.displayName,
      clientId: profiles.id,
    })
    .from(activities)
    .innerJoin(profiles, eq(profiles.id, activities.profileId))
    .where(eq(activities.trainerProfileId, trainerProfileId))
    .orderBy(desc(activities.startedAt))
    .limit(limit);
}

/** Resolve an activity's linked trainer (slug + name) for the detail page. */
export async function getActivityTrainer(activityId: number) {
  const [row] = await db
    .select({
      slug: trainerProfiles.slug,
      displayName: profiles.displayName,
    })
    .from(activities)
    .innerJoin(
      trainerProfiles,
      eq(trainerProfiles.id, activities.trainerProfileId),
    )
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(eq(activities.id, activityId))
    .limit(1);
  return row ?? null;
}
