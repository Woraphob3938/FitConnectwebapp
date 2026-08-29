import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Container from "@/components/ui/container";
import { getSessionWithProfile } from "@/lib/auth/profile";
import { listClientBookings } from "@/lib/db/queries/bookings";
import { formatThb } from "@/lib/format";

export const metadata: Metadata = {
  title: "การจองของฉัน — FitConnect",
};

const STATUS_LABEL: Record<string, { text: string; tone: string }> = {
  pending: { text: "รอเทรนเนอร์ยืนยัน", tone: "bg-warning/10 text-warning" },
  confirmed: { text: "ยืนยันแล้ว", tone: "bg-brand-tint text-brand" },
  completed: { text: "เสร็จสิ้น", tone: "bg-surface-muted text-ink-muted" },
  cancelled_by_client: { text: "ยกเลิกโดยคุณ", tone: "bg-surface-muted text-ink-muted" },
  cancelled_by_trainer: { text: "ยกเลิกโดยเทรนเนอร์", tone: "bg-surface-muted text-ink-muted" },
  declined: { text: "ถูกปฏิเสธ", tone: "bg-danger/10 text-danger" },
  expired: { text: "หมดอายุ", tone: "bg-surface-muted text-ink-muted" },
};

type Props = {
  searchParams?: Promise<{ status?: string }>;
};

export default async function BookingsPage({ searchParams }: Props) {
  const session = await getSessionWithProfile();
  if (!session?.user) redirect("/auth/sign-in");

  const sp = (await searchParams) ?? {};
  const currentTab = sp.status ?? "all";

  const allBookings = await listClientBookings(session.user.id);

  const pendingCount = allBookings.filter((b) => b.status === "pending").length;
  const confirmedCount = allBookings.filter((b) => b.status === "confirmed").length;
  const completedCount = allBookings.filter(
    (b) =>
      b.status === "completed" ||
      b.status === "cancelled_by_client" ||
      b.status === "cancelled_by_trainer" ||
      b.status === "declined" ||
      b.status === "expired",
  ).length;

  const filteredBookings = allBookings.filter((b) => {
    if (currentTab === "pending") return b.status === "pending";
    if (currentTab === "confirmed") return b.status === "confirmed";
    if (currentTab === "completed") {
      return (
        b.status === "completed" ||
        b.status === "cancelled_by_client" ||
        b.status === "cancelled_by_trainer" ||
        b.status === "declined" ||
        b.status === "expired"
      );
    }
    return true;
  });

  const TABS = [
    { key: "all", label: "ทั้งหมด", count: allBookings.length, href: "/bookings" },
    { key: "pending", label: "รอยืนยัน", count: pendingCount, href: "/bookings?status=pending" },
    { key: "confirmed", label: "ยืนยันแล้ว", count: confirmedCount, href: "/bookings?status=confirmed" },
    { key: "completed", label: "ประวัติที่ผ่านมา", count: completedCount, href: "/bookings?status=completed" },
  ];

  return (
    <Container className="py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">การจองของฉัน</h1>
          <p className="mt-1 text-sm text-ink-muted">
            ติดตามสถานะคำขอจอง ตารางนัดหมาย และประวัติการฝึกของคุณ
          </p>
        </div>
        <Link
          href="/trainers"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-bright sm:text-sm"
        >
          + ค้นหาเทรนเนอร์เพิ่ม
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto border-b border-line pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-brand text-white shadow-xs"
                  : "border border-line bg-background text-ink hover:border-brand/40 hover:bg-brand-tint-soft"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                  isActive ? "bg-white/20 text-white" : "bg-surface-muted text-ink-muted"
                }`}
              >
                {tab.count}
              </span>
            </Link>
          );
        })}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface-muted p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-tint text-xl text-brand">
            📅
          </div>
          <p className="mt-3 text-base font-semibold text-ink">
            {currentTab === "all" ? "ยังไม่มีประวัติการจอง" : "ไม่มีรายการในหมวดหมู่นี้"}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            ค้นหาเทรนเนอร์ที่ตรงใจและเริ่มนัดหมายเซสชันแรกของคุณได้เลย
          </p>
          <Link
            href="/trainers"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            ค้นหาเทรนเนอร์
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {filteredBookings.map((booking) => {
            const status = STATUS_LABEL[booking.status] ?? STATUS_LABEL.pending;
            const isConfirmed = booking.status === "confirmed";
            const isPending = booking.status === "pending";

            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-line bg-background p-5 shadow-2xs transition-shadow hover:shadow-xs"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/trainers/${booking.trainerSlug}`}
                        className="text-lg font-bold text-ink hover:text-brand hover:underline"
                      >
                        {booking.trainerName}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.tone}`}
                      >
                        {status.text}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-medium text-brand">
                        🗓️ {formatBookingRange(booking.scheduledStart, booking.scheduledEnd)}
                      </span>
                      <span className="text-ink-muted">
                        ค่าบริการ: <span className="font-bold text-ink">{formatThb(booking.priceAmount)}</span>
                      </span>
                    </div>

                    {booking.clientNote && (
                      <p className="mt-3 rounded-xl bg-surface-muted px-3.5 py-2.5 text-sm text-ink leading-relaxed">
                        <span className="text-xs font-semibold text-ink-muted">โน้ตที่ระบุ: </span>“{booking.clientNote}”
                      </p>
                    )}

                    {isPending && (
                      <p className="mt-2 text-xs text-ink-muted">
                        💡 เทรนเนอร์กำลังตรวจสอบคำขอ คุณจะได้รับการแจ้งเตือนและสามารถแชทได้ทันทีเมื่อยืนยัน
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-row flex-wrap items-center gap-2 border-t border-line pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    {isConfirmed && (
                      <Link
                        href="/chat"
                        className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-bright sm:w-auto"
                      >
                        💬 แชทกับเทรนเนอร์
                      </Link>
                    )}
                    <Link
                      href={`/trainers/${booking.trainerSlug}`}
                      className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-line px-4 text-xs font-semibold text-ink hover:bg-surface-muted sm:w-auto"
                    >
                      ดูโปรไฟล์เทรนเนอร์
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}

function formatBookingRange(start: Date, end: Date): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  return `${startDate.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })} · ${startDate.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}–${endDate.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })} น.`;
}
