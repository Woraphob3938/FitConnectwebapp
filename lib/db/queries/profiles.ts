import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, trainerProfiles } from "@/lib/db/schema";
import type { z } from "zod";
import type { profileInputSchema } from "@/lib/profile";

export async function getOwnProfile(id: string) {
  const [profile] = await db
    .select({
      id: profiles.id,
      role: profiles.role,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      phone: profiles.phone,
      createdAt: profiles.createdAt,
      trainerSlug: trainerProfiles.slug,
      trainerStatus: trainerProfiles.status,
      trainerHeadline: trainerProfiles.headline,
    })
    .from(profiles)
    .leftJoin(trainerProfiles, eq(trainerProfiles.profileId, profiles.id))
    .where(eq(profiles.id, id))
    .limit(1);

  return profile ?? null;
}

export async function getPublicProfile(id: string) {
  const [profile] = await db
    .select({
      role: profiles.role,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      createdAt: profiles.createdAt,
      trainerSlug: trainerProfiles.slug,
      trainerStatus: trainerProfiles.status,
    })
    .from(profiles)
    .leftJoin(trainerProfiles, eq(trainerProfiles.profileId, profiles.id))
    .where(and(eq(profiles.id, id), eq(profiles.isBanned, false)))
    .limit(1);

  return profile ?? null;
}

export async function updateOwnProfile(
  id: string,
  values: z.infer<typeof profileInputSchema>,
) {
  await db
    .update(profiles)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(profiles.id, id));
}
