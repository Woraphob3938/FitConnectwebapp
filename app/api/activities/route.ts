import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { trainerProfiles } from "@/lib/db/schema";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { createActivity } from "@/lib/db/queries/activities";
import { routeDistanceM, type RoutePoint } from "@/lib/geo";
import {
  MAX_DISTANCE_M,
  MAX_DURATION_S,
  createActivitySchema,
} from "@/lib/validations/activity";

/**
 * POST /api/activities — persist a recorded GPS route.
 * Trust model (mirrors bookings.price_amount, arch §5.9): distance and
 * duration are recomputed server-side from the route coordinates and
 * timestamps; client-supplied figures never reach the database.
 * `trainerProfileId` is optional and revalidated against ACTIVE trainer
 * profiles — a client cannot link an activity to an arbitrary row.
 */
export async function POST(request: Request) {
  const session = await getSessionWithProfile();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = createActivitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { type, title, note, route, trainerProfileId } = parsed.data;

  const distanceM = Math.round(routeDistanceM(route as RoutePoint[]));
  const startedAtMs = route[0][2];
  const endedAtMs = route[route.length - 1][2];
  const durationS = Math.max(0, Math.round((endedAtMs - startedAtMs) / 1000));

  if (distanceM > MAX_DISTANCE_M || durationS > MAX_DURATION_S) {
    return NextResponse.json({ error: "activity_out_of_range" }, { status: 400 });
  }

  let validatedTrainerProfileId: number | null = null;
  if (trainerProfileId) {
    const [trainer] = await db
      .select({ id: trainerProfiles.id })
      .from(trainerProfiles)
      .where(
        and(
          eq(trainerProfiles.id, trainerProfileId),
          eq(trainerProfiles.status, "active"),
        ),
      )
      .limit(1);
    // Unknown/inactive trainer ids are silently dropped, not rejected: the
    // activity itself is still valid user data.
    validatedTrainerProfileId = trainer?.id ?? null;
  }

  const row = await createActivity({
    profileId: session.user.id,
    type,
    title: title ?? null,
    note: note ?? null,
    route: route as RoutePoint[],
    distanceM,
    durationS,
    startedAt: new Date(startedAtMs),
    endedAt: new Date(endedAtMs),
    trainerProfileId: validatedTrainerProfileId,
  });

  return NextResponse.json({ id: row.id }, { status: 201 });
}
