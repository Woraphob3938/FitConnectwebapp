import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import {
  getTrainerProfileForUser,
  listTrainerBookings,
} from "@/lib/db/queries/bookings";
import { listTrainerClientActivities } from "@/lib/db/queries/activities";
import { decideBookingAction } from "@/app/trainer/actions";
import { formatDistance, formatDuration } from "@/lib/geo";
import { formatThb } from "@/lib/format";

export const metadata: Metadata = {
  title: "แดชบอร์ดเทรนเนอร์ — FitConnect",
};

const TYPE_LABEL = { walk: "เดิน", run: "วิ่ง", cycle: "ปั่นจักรยาน" } as const;

export default async function TrainerDashboardPage() {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const trainer = await getTrainerProfileForUser(session.user.id);
  if (!trainer || trainer.role !== "trainer") {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-bold text-ink">สำหรับเทรนเนอร์เท่านั้น</h1>
          <p className="mt-2 text-ink-muted">บัญชีนี้ไม่ใช่บัญชีเทรนเนอร์</p>
          <Link href="/" className="mt-6 inline-block font-medium text-brand hover:text-brand-bright">
            กลับหน้าแรก
          </Link>
        </div>
      </Container>
    );
  }

  const [bookings, clientActivities] = await Promise.all([
    listTrainerBookings(trainer.id),
    listTrainerClientActivities(trainer.id),
  ]);

  const pending = bookings.filter((b) => b.status === "pending");
  const active = bookings.filter(
    (b) => b.status === "confirmed" || b.status === "completed",
  );

  return (
    <Container className="py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">แดชบอร์ดเทรนเนอร์</h1>
          <p className="mt-1 text-sm text-ink-muted">
            ยินดีต้อนรับคุณ {trainer.displayName} · จัดการคำขอจอง ตารางสอน และกิจกรรม
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/trainer/certifications"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-brand px-4 text-xs font-semibold text-brand hover:bg-brand-tint-soft sm:text-sm"
          >
            จัดการใบรับรอง
          </Link>
          <Link
            href={`/trainers/${trainer.slug}`}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-line px-4 text-xs font-semibold text-ink hover:bg-surface-muted sm:text-sm"
          >
            ดูหน้าโปรไฟล์ของฉัน
          </Link>
          <Link
            href="/chat"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-bright sm:text-sm"
          >
            ข้อความแชท
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-brand-tint-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">คำขอจองใหม่</span>
            <span className="flex size-7 items-center justify-center rounded-full bg-warning/20 text-xs font-bold text-warning">
              ⏳
            </span>
          </div>
          <div className="mt-3 text-3xl font-black text-ink">{pending.length}</div>
          <p className="mt-1 text-xs text-ink-muted">รอคุณพิจารณายืนยัน</p>
        </div>

        <div className="rounded-2xl border border-line bg-brand-tint-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">นัดหมายที่ยืนยันแล้ว</span>
            <span className="flex size-7 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand">
              ✓
            </span>
          </div>
          <div className="mt-3 text-3xl font-black text-brand">{active.length}</div>
          <p className="mt-1 text-xs text-ink-muted">เซสชันที่พร้อมเทรน</p>
        </div>

        <div className="rounded-2xl border border-line bg-brand-tint-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">กิจกรรมลูกค้า</span>
            <span className="flex size-7 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-ink">
              🏃
            </span>
          </div>
          <div className="mt-3 text-3xl font-black text-ink">{clientActivities.length}</div>
          <p className="mt-1 text-xs text-ink-muted">บันทึกร่วมกับคุณ</p>
        </div>
      </div>

      {/* Quick Jump Navigation Bar */}
      <div className="mt-8 flex items-center gap-2 overflow-x-auto border-b border-line pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <a
          href="#pending-heading"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-background px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <span>คำขอจอง</span>
          {pending.length > 0 && (
            <span className="rounded-full bg-warning/20 px-1.5 py-0.2 text-[10px] font-bold text-warning">
              {pending.length}
            </span>
          )}
        </a>
        <a
          href="#schedule-heading"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-background px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <span>ตารางนัดหมาย ({active.length})</span>
        </a>
        <a
          href="#activities-heading"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-background px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <span>กิจกรรมลูกค้า ({clientActivities.length})</span>
        </a>
      </div>

      {/* Pending booking requests */}
      <section aria-labelledby="pending-heading" className="mt-8 scroll-mt-24">
        <div className="flex items-center justify-between">
          <h2 id="pending-heading" className="text-lg font-bold text-ink sm:text-xl">
            คำขอจองรอยืนยัน ({pending.length})
          </h2>
          {pending.length > 0 && (
            <span className="text-xs font-medium text-warning">ต้องดำเนินการ</span>
          )}
        </div>
        {pending.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-surface-muted p-8 text-center">
            <p className="text-sm font-medium text-ink">ยังไม่มีคำขอจองใหม่ในขณะนี้</p>
            <p className="mt-1 text-xs text-ink-muted">
              เมื่อมีลูกค้าจองเซสชัน รายการจะปรากฏที่นี่เพื่อให้คุณตอบรับหรือปฏิเสธ
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {pending.map((booking) => (
              <li key={booking.id} className="rounded-2xl border border-line bg-background p-5 shadow-2xs">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-base font-bold text-ink">{booking.clientName}</p>
                      <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-medium text-warning">
                        รอยืนยัน
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-brand">
                      {formatBookingRange(booking.scheduledStart, booking.scheduledEnd)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      อัตราค่าบริการ: <span className="font-semibold text-ink">{formatThb(booking.priceAmount)}</span>
                    </p>
                    {booking.clientNote && (
                      <div className="mt-3 rounded-xl bg-surface-muted p-3 text-sm text-ink">
                        <span className="text-xs font-semibold text-ink-muted">โน้ตจากลูกค้า:</span>
                        <p className="mt-0.5 whitespace-pre-line leading-relaxed">“{booking.clientNote}”</p>
                      </div>
                    )}
                  </div>

                  {/* Decision Actions (Mobile full-width, Desktop inline) */}
                  <div className="flex flex-row gap-2 border-t border-line pt-3 sm:flex-col sm:border-0 sm:pt-0">
                    <form action={decideBookingAction} className="flex-1 sm:flex-initial">
                      <input type="hidden" name="bookingId" value={booking.id} />
                      <input type="hidden" name="clientId" value={booking.clientId} />
                      <input type="hidden" name="decision" value="confirm" />
                      <button
                        type="submit"
                        className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        ✓ ยืนยันการจอง
                      </button>
                    </form>
                    <form action={decideBookingAction} className="flex-1 sm:flex-initial">
                      <input type="hidden" name="bookingId" value={booking.id} />
                      <input type="hidden" name="decision" value="decline" />
                      <button
                        type="submit"
                        className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-line px-5 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        ปฏิเสธ
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Confirmed / completed schedule */}
      <section aria-labelledby="schedule-heading" className="mt-12 scroll-mt-24">
        <h2 id="schedule-heading" className="text-lg font-bold text-ink sm:text-xl">
          ตารางนัดหมายที่ยืนยันแล้ว ({active.length})
        </h2>
        {active.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-surface-muted p-8 text-center">
            <p className="text-sm font-medium text-ink">ยังไม่มีตารางที่ยืนยันแล้ว</p>
            <p className="mt-1 text-xs text-ink-muted">รายการที่ได้รับการยืนยันจะแสดงในส่วนนี้</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {active.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-background p-4 shadow-2xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{booking.clientName}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {formatBookingRange(booking.scheduledStart, booking.scheduledEnd)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-bold text-brand">
                    {formatThb(booking.priceAmount)}
                  </span>
                  <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand">
                    {booking.status === "confirmed" ? "ยืนยันแล้ว" : "เสร็จสิ้น"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Client activities recorded with this trainer */}
      <section aria-labelledby="activities-heading" className="mt-12 scroll-mt-24">
        <h2 id="activities-heading" className="text-lg font-bold text-ink sm:text-xl">
          กิจกรรมที่ลูกค้าบันทึกกับคุณ ({clientActivities.length})
        </h2>
        {clientActivities.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-surface-muted p-8 text-center">
            <p className="text-sm font-medium text-ink">ยังไม่มีลูกค้าบันทึกกิจกรรมร่วมกับคุณ</p>
            <p className="mt-1 text-xs text-ink-muted">
              เมื่อลูกค้าเลือกชื่อคุณในหน้าบันทึกเส้นทาง GPS กิจกรรมจะซิงก์มาแสดงที่นี่โดยอัตโนมัติ
            </p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clientActivities.map((activity) => (
              <li key={activity.id}>
                <Link
                  href={`/activities/${activity.id}`}
                  className="block rounded-2xl border border-line bg-background p-4 transition-all hover:border-brand hover:bg-brand-tint-soft hover:shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-ink">{activity.clientName}</p>
                    <span className="text-xs text-ink-muted">
                      {new Date(activity.startedAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="rounded-full bg-brand-tint px-2 py-0.5 text-xs font-semibold text-brand">
                      {TYPE_LABEL[activity.type]}
                    </span>
                    <span className="text-xs font-semibold text-ink">
                      {formatDistance(activity.distanceM)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    ⏱ {formatDuration(activity.durationS)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}

function formatBookingRange(start: Date, end: Date): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const dateStr = startDate.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = `${startDate.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}–${endDate.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.`;
  return `${dateStr} · ${timeStr}`;
}

