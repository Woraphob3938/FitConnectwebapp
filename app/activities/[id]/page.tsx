import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Container from "@/components/ui/container";
import RouteMap from "@/components/activity/route-map";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { getActivity, getActivityTrainer } from "@/lib/db/queries/activities";
import { formatDistance, formatDuration, formatPace, type RoutePoint } from "@/lib/geo";
import { formatDateTh } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

const TYPE_LABEL = { walk: "เดิน", run: "วิ่ง", cycle: "ปั่นจักรยาน" } as const;

export const metadata: Metadata = {
  title: "รายละเอียดกิจกรรม — FitConnect",
};

/** Runtime guard for the JSONB route column before it reaches the map. */
function asRoutePointArray(value: unknown): RoutePoint[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (p): p is RoutePoint =>
      Array.isArray(p) &&
      p.length === 3 &&
      typeof p[0] === "number" &&
      typeof p[1] === "number" &&
      typeof p[2] === "number",
  );
}

export default async function ActivityDetailPage({ params }: Props) {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const activity = await getActivity(numericId, session.user.id);
  if (!activity) notFound();

  const trainer = await getActivityTrainer(activity.id);

  const route = asRoutePointArray(activity.route);
  const pace = formatPace(activity.distanceM, activity.durationS);
  const avgSpeedKmh =
    activity.durationS > 0 ? (activity.distanceM / 1000) / (activity.durationS / 3600) : 0;

  return (
    <Container className="py-8 sm:py-10">
      <Link href="/activities" className="text-sm font-medium text-brand hover:text-brand-bright">
        ← กิจกรรมทั้งหมด
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-medium text-brand">
          {TYPE_LABEL[activity.type]}
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {activity.title ?? `${TYPE_LABEL[activity.type]} ${formatDateTh(activity.startedAt)}`}
        </h1>
      </div>
      <p className="mt-1 text-sm text-ink-muted">
        {formatDateTh(activity.startedAt)} ·{" "}
        {new Date(activity.startedAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.
      </p>

      {trainer && (
        <p className="mt-2 text-sm">
          <span className="text-ink-muted">เทรนกับ </span>
          <Link
            href={`/trainers/${trainer.slug}`}
            className="font-medium text-brand hover:text-brand-bright"
          >
            {trainer.displayName}
          </Link>
        </p>
      )}

      <div className="mt-6">
        <RouteMap route={route} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="ระยะทาง" value={formatDistance(activity.distanceM)} />
        <Stat label="เวลา" value={formatDuration(activity.durationS)} />
        <Stat label="เพซ" value={pace} />
        <Stat label="ความเร็วเฉลี่ย" value={`${avgSpeedKmh.toFixed(1)} กม./ชม.`} />
      </div>

      {activity.note && (
        <div className="mt-6 rounded-xl border border-line p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">โน้ต</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{activity.note}</p>
        </div>
      )}
    </Container>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-brand-tint-soft p-4">
      <div className="text-xs text-ink-muted">{label}</div>
      <div className="mt-1 text-lg font-bold text-ink sm:text-xl">{value}</div>
    </div>
  );
}
