import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { connection } from "next/server";

/**
 * Fetches the current session and ensures a `profiles` row exists for the user
 * (idempotent; roles default to 'user', server-only writes per architecture).
 * Returns the session or null when logged out.
 */
export async function getSessionWithProfile() {
  await connection();
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;

  try {
    await db
      .insert(profiles)
      .values({ id: session.user.id, displayName: session.user.name ?? "ผู้ใช้" })
      .onConflictDoNothing();
  } catch {
    // Profile creation is best-effort here; never break a page on it.
  }

  return session;
}
