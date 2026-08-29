"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button from "@/components/ui/button";
import { createBookingAction, type BookingFormState } from "@/app/trainers/[slug]/actions";
import { formatThb } from "@/lib/format";

const initialState: BookingFormState = { status: "idle", message: "" };

const SLOT_OPTIONS = Array.from({ length: 27 }, (_, i) => {
  const minutes = 8 * 60 + i * 30; // 08:00 → 21:00
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return { value: `${h}:${m}`, label: `${h}:${m}` };
});

type Props = {
  trainerProfileId: number;
  /** Satang minor units, straight from trainer_profiles.hourly_rate. */
  hourlyRate: number;
  trainerName: string;
  isAuthed: boolean;
  isOwnTrainer: boolean;
};

function todayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Booking widget for the trainer profile sidebar. On success the server action
 * creates a pending booking + a chat thread and redirects to the conversation.
 */
export default function BookingPanel({
  trainerProfileId,
  hourlyRate,
  trainerName,
  isAuthed,
  isOwnTrainer,
}: Props) {
  const [state, formAction, pending] = useActionState(createBookingAction, initialState);

  if (isOwnTrainer) {
    return (
      <p className="text-sm leading-relaxed text-ink-muted">
        นี่คือหน้าโปรไฟล์ของคุณเอง — จัดการคำขอจองได้ที่แดชบอร์ดเทรนเนอร์
      </p>
    );
  }

  if (!isAuthed) {
    return (
      <div className="space-y-3">
        <p className="text-sm leading-relaxed text-ink-muted">
          เข้าสู่ระบบเพื่อจองเซสชันกับ{trainerName}
        </p>
        <Link
          href="/auth/sign-in"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-brand font-semibold text-white transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          เข้าสู่ระบบเพื่อจอง
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="trainerProfileId" value={trainerProfileId} />

      <div>
        <label htmlFor="booking-date" className="block text-sm font-medium text-ink">
          วันที่
        </label>
        <input
          id="booking-date"
          name="date"
          type="date"
          required
          min={todayLocalISO()}
          className="mt-1.5 h-11 w-full rounded-lg border border-line bg-background px-3 text-base text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        />
      </div>

      <div>
        <label htmlFor="booking-time" className="block text-sm font-medium text-ink">
          เวลาเริ่ม
        </label>
        <select
          id="booking-time"
          name="startTime"
          required
          defaultValue="17:00"
          className="mt-1.5 h-11 w-full rounded-lg border border-line bg-background px-3 text-base text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        >
          {SLOT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label} น.
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="booking-duration" className="block text-sm font-medium text-ink">
          ระยะเวลา
        </label>
        <select
          id="booking-duration"
          name="durationHours"
          required
          defaultValue="1"
          className="mt-1.5 h-11 w-full rounded-lg border border-line bg-background px-3 text-base text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        >
          <option value="1">1 ชั่วโมง</option>
          <option value="1.5">1.5 ชั่วโมง</option>
          <option value="2">2 ชั่วโมง</option>
        </select>
      </div>

      <div>
        <label htmlFor="booking-note" className="block text-sm font-medium text-ink">
          โน้ตถึงเทรนเนอร์ (ถ้ามี)
        </label>
        <textarea
          id="booking-note"
          name="clientNote"
          rows={2}
          maxLength={1000}
          placeholder="เช่น เป้าหมาย อาการบาดเจ็บ หรือสถานที่ที่สะดวก"
          className="mt-1.5 w-full rounded-lg border border-line bg-background px-3 py-2 text-base text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        />
      </div>

      <p className="rounded-lg bg-brand-tint px-3 py-2 text-sm text-ink">
        ยืนยันการจองโดยเทรนเนอร์ — คุณสามารถคุยรายละเอียดกันทางแชทได้ทันทีหลังจอง
      </p>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "กำลังจอง…" : `จองเซสชัน · ${formatThb(hourlyRate)}/ชม.`}
      </Button>

      {state.status === "error" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
    </form>
  );
}
