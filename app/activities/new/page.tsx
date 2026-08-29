import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, eq, and } from "drizzle-orm";
import Container from "@/components/ui/container";
import RouteRecorder from "@/components/activity/route-recorder";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { db } from "@/lib/db";
import { profiles, trainerProfiles } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "บันทึกกิจกรรม — FitConnect",
};

export default async function NewActivityPage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  // Active trainers, for the optional "trained with" picker.
  const trainers = await db
    .select({
      id: trainerProfiles.id,
      displayName: profiles.displayName,
    })
    .from(trainerProfiles)
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(and(eq(trainerProfiles.status, "active")))
    .orderBy(asc(profiles.displayName));

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-ink">บันทึกกิจกรรม</h1>
      <p className="mt-1 text-sm text-ink-muted">
        เปิด GPS แล้วออกเดิน — เส้นทาง ระยะทาง และเวลาจะถูกบันทึกแบบเรียลไทม์
      </p>
      <div className="mt-6">
        <RouteRecorder trainers={trainers} />
      </div>
    </Container>
  );
}
