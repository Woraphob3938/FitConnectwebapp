import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { listActivities } from "@/lib/db/queries/activities";
import { formatDistance, formatDuration, formatPace } from "@/lib/geo";
import { formatDateTh } from "@/lib/format";

export const metadata: Metadata = {
  title: "กิจกรรมของฉัน — FitConnect",
};

const TYPE_LABEL = { walk: "เดิน", run: "วิ่ง", cycle: "ปั่นจักรยาน" } as const;

export default async function ActivitiesPage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const rows = await listActivities(session.user.id);

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink">กิจกรรมของฉัน</h1>
          <p className="mt-1 text-sm text-ink-muted">เส้นทางที่คุณบันทึกไว้ทั้งหมด</p>
        </div>
        <Link
          href="/activities/new"
          className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-brand px-5 font-medium text-white transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          + บันทึกกิจกรรม
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-line p-10 text-center">
          <p className="text-ink-muted">ยังไม่มีกิจกรรมที่บันทึกไว้</p>
          <p className="mt-1 text-sm text-ink-muted">
            เปิด GPS แล้วออกไปเดินหรือวิ่ง — เส้นทางของคุณจะถูกบันทึกไว้ที่นี่
          </p>
          <Link
            href="/activities/new"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-brand px-5 font-medium text-white transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            เริ่มบันทึกครั้งแรก
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((a) => {
            const pace = formatPace(a.distanceM, a.durationS);
            return (
              <li key={a.id}>
                <Link
                  href={`/activities/${a.id}`}
                  className="block rounded-xl border border-line p-5 transition-colors hover:border-brand hover:bg-brand-tint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-medium text-brand">
                      {TYPE_LABEL[a.type]}
                    </span>
                    <span className="text-xs text-ink-muted">{formatDateTh(a.startedAt)}</span>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-ink">{formatDistance(a.distanceM)}</div>
                  <div className="mt-1 flex gap-3 text-sm text-ink-muted">
                    <span>⏱ {formatDuration(a.durationS)}</span>
                    {pace !== "—" && <span>· {pace}</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}
