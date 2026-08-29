import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  bookings,
  conversationMembers,
  conversations,
  profiles,
  trainerProfiles,
} from "@/lib/db/schema";

/**
 * Booking queries. Price is ALWAYS server-derived from trainer_profiles
 * (satang) — client-supplied amounts never reach the database (arch §5.9).
 * Overlap protection comes from the `bookings_no_overlap` DB exclusion
 * constraint (pending/confirmed) — a race here surfaces as a Postgres error.
 */

export interface CreateBookingInput {
  clientId: string;
  trainerProfileId: number;
  scheduledStart: Date;
  scheduledEnd: Date;
  clientNote: string | null;
}

export type CreateBookingResult =
  | { ok: true; bookingId: number; conversationId: number }
  | { ok: false; reason: "trainer_not_found" | "overlap" | "unknown" };

export async function createBookingWithConversation(
  input: CreateBookingInput,
): Promise<CreateBookingResult> {
  // Trainer must exist and be bookable (active). Clients can't book themselves.
  const [trainer] = await db
    .select({
      id: trainerProfiles.id,
      profileId: trainerProfiles.profileId,
      hourlyRate: trainerProfiles.hourlyRate,
    })
    .from(trainerProfiles)
    .where(
      and(
        eq(trainerProfiles.id, input.trainerProfileId),
        eq(trainerProfiles.status, "active"),
      ),
    )
    .limit(1);

  if (!trainer || trainer.profileId === input.clientId) {
    return { ok: false, reason: "trainer_not_found" };
  }

  const hours =
    (input.scheduledEnd.getTime() - input.scheduledStart.getTime()) / 3_600_000;
  const priceAmount = Math.round(trainer.hourlyRate * hours);

  let bookingId: number;
  try {
    const [row] = await db
      .insert(bookings)
      .values({
        clientId: input.clientId,
        trainerProfileId: trainer.id,
        scheduledStart: input.scheduledStart,
        scheduledEnd: input.scheduledEnd,
        priceAmount,
        clientNote: input.clientNote,
        status: "pending",
      })
      .returning({ id: bookings.id });
    bookingId = row.id;
  } catch {
    // bookings_no_overlap exclusion violation (or a race with it).
    return { ok: false, reason: "overlap" };
  }

  const conversationId = await getOrCreateConversation(
    input.clientId,
    trainer.profileId,
    bookingId,
  );

  return { ok: true, bookingId, conversationId };
}

/**
 * Returns the existing 1:1 thread for a profile pair, or creates it with both
 * members. The pair-key unique index makes this idempotent under races; a
 * concurrent duplicate insert falls back to a re-read.
 */
export async function getOrCreateConversation(
  profileIdA: string,
  profileIdB: string,
  bookingId: number | null,
): Promise<number> {
  const [pairKeyA, pairKeyB] =
    profileIdA < profileIdB
      ? [profileIdA, profileIdB]
      : [profileIdB, profileIdA];

  const [existing] = await db
    .select({ id: conversations.id })
    .from(conversations)
    .where(
      and(eq(conversations.pairKeyA, pairKeyA), eq(conversations.pairKeyB, pairKeyB)),
    )
    .limit(1);

  if (existing) {
    if (bookingId !== null) {
      await db
        .update(conversations)
        .set({ bookingId, updatedAt: new Date() })
        .where(eq(conversations.id, existing.id));
    }
    return existing.id;
  }

  try {
    const [created] = await db
      .insert(conversations)
      .values({ pairKeyA, pairKeyB, bookingId })
      .returning({ id: conversations.id });

    await db.insert(conversationMembers).values([
      { conversationId: created.id, profileId: pairKeyA },
      { conversationId: created.id, profileId: pairKeyB },
    ]);

    return created.id;
  } catch {
    // Unique-index race — someone else created the same thread.
    const [row] = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(eq(conversations.pairKeyA, pairKeyA), eq(conversations.pairKeyB, pairKeyB)),
      )
      .limit(1);
    return row.id;
  }
}

export async function listClientBookings(clientId: string, limit = 30) {
  return db
    .select({
      id: bookings.id,
      status: bookings.status,
      scheduledStart: bookings.scheduledStart,
      scheduledEnd: bookings.scheduledEnd,
      priceAmount: bookings.priceAmount,
      clientNote: bookings.clientNote,
      trainerName: profiles.displayName,
      trainerSlug: trainerProfiles.slug,
    })
    .from(bookings)
    .innerJoin(trainerProfiles, eq(trainerProfiles.id, bookings.trainerProfileId))
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(eq(bookings.clientId, clientId))
    .orderBy(desc(bookings.createdAt))
    .limit(limit);
}

export async function listTrainerBookings(trainerProfileId: number, limit = 30) {
  return db
    .select({
      id: bookings.id,
      status: bookings.status,
      scheduledStart: bookings.scheduledStart,
      scheduledEnd: bookings.scheduledEnd,
      priceAmount: bookings.priceAmount,
      clientNote: bookings.clientNote,
      clientName: profiles.displayName,
      clientId: profiles.id,
    })
    .from(bookings)
    .innerJoin(profiles, eq(profiles.id, bookings.clientId))
    .where(eq(bookings.trainerProfileId, trainerProfileId))
    .orderBy(desc(bookings.createdAt))
    .limit(limit);
}

/** Status transition authorized by ownership: only the booking's trainer. */
export async function setTrainerBookingStatus(
  bookingId: number,
  trainerProfileId: number,
  status: "confirmed" | "declined" | "cancelled_by_trainer" | "completed",
) {
  const [row] = await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(
      and(eq(bookings.id, bookingId), eq(bookings.trainerProfileId, trainerProfileId)),
    )
    .returning({ id: bookings.id });
  return row ?? null;
}

/** Status transition authorized by ownership: only the booking's client. */
export async function setClientBookingStatus(
  bookingId: number,
  clientId: string,
  status: "cancelled_by_client",
) {
  const [row] = await db
    .update(bookings)
    .set({ status, cancelledBy: clientId, updatedAt: new Date() })
    .where(and(eq(bookings.id, bookingId), eq(bookings.clientId, clientId)))
    .returning({ id: bookings.id });
  return row ?? null;
}

/** Resolve the trainer profile row belonging to a signed-in account. */
export async function getTrainerProfileForUser(profileId: string) {
  const [row] = await db
    .select({
      id: trainerProfiles.id,
      slug: trainerProfiles.slug,
      status: trainerProfiles.status,
      role: profiles.role,
      displayName: profiles.displayName,
    })
    .from(trainerProfiles)
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(eq(trainerProfiles.profileId, profileId))
    .limit(1);
  return row ?? null;
}
