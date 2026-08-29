import { cookies } from "next/headers";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles, trainerProfiles } from "@/lib/db/schema";

/**
 * Fetches the current session and ensures a `profiles` row exists for the user.
 * Reads the `fc_signup_role` cookie to set the role ('trainer' or 'user') and
 * initializes a draft `trainer_profiles` record for trainers.
 * Returns the session or null when logged out.
 */
export async function getSessionWithProfile() {
  await connection();
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;

  try {
    const cookieStore = await cookies();
    const signupRole = cookieStore.get("fc_signup_role")?.value;
    const isTrainer = signupRole === "trainer";

    const [existing] = await db
      .select({ id: profiles.id, role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, session.user.id))
      .limit(1);

    if (!existing) {
      await db
        .insert(profiles)
        .values({
          id: session.user.id,
          displayName:
            session.user.name?.trim() || (isTrainer ? "เทรนเนอร์" : "ผู้ใช้"),
          role: isTrainer ? "trainer" : "user",
        })
        .onConflictDoNothing();

      if (isTrainer) {
        const cleanId =
          session.user.id
            .replace(/[^a-z0-9]/gi, "")
            .toLowerCase()
            .slice(0, 10) || "t";
        const slug = `trainer-${cleanId}-${Date.now().toString(36).slice(-4)}`;

        await db
          .insert(trainerProfiles)
          .values({
            profileId: session.user.id,
            slug,
            headline: "เทรนเนอร์ส่วนบุคคล",
            bio: "ยินดีต้อนรับสู่หน้าโปรไฟล์เทรนเนอร์ พร้อมให้คำแนะนำและร่วมวางแผนการออกกำลังกายให้ตรงตามเป้าหมายของคุณ",
            city: "กรุงเทพมหานคร",
            hourlyRate: 500,
            status: "draft",
          })
          .onConflictDoNothing();
      }
    }
  } catch {
    // Profile creation is best-effort here; never break a page on it.
  }

  return session;
}
