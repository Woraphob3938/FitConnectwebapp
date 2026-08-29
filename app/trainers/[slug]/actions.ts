"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { createBookingWithConversation } from "@/lib/db/queries/bookings";
import { createBookingSchema } from "@/lib/validations/booking";

export type BookingFormState = {
  status: "idle" | "error";
  message: string;
};

/** Trainer timezone contract: slots are picked in Asia/Bangkok local time. */
const TZ_OFFSET = "+07:00";

export async function createBookingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return { status: "error", message: "กรุณาเข้าสู่ระบบก่อนจองเซสชัน" };
  }

  const parsed = createBookingSchema.safeParse({
    trainerProfileId: Number(formData.get("trainerProfileId")),
    date: formData.get("date"),
    startTime: formData.get("startTime"),
    durationHours: Number(formData.get("durationHours")),
    clientNote: formData.get("clientNote") || null,
  });

  if (!parsed.success) {
    return { status: "error", message: "กรุณาเลือกวัน เวลา และระยะเวลาให้ครบถ้วน" };
  }

  const { trainerProfileId, date, startTime, durationHours, clientNote } = parsed.data;

  // Asia/Bangkok wall-clock → absolute instant.
  const scheduledStart = new Date(`${date}T${startTime}:00${TZ_OFFSET}`);
  if (Number.isNaN(scheduledStart.getTime())) {
    return { status: "error", message: "รูปแบบวันเวลาไม่ถูกต้อง" };
  }
  if (scheduledStart.getTime() <= Date.now()) {
    return { status: "error", message: "กรุณาเลือกเวลาที่ยังไม่ผ่านมา" };
  }

  const scheduledEnd = new Date(scheduledStart.getTime() + durationHours * 3_600_000);

  const result = await createBookingWithConversation({
    clientId: session.user.id,
    trainerProfileId,
    scheduledStart,
    scheduledEnd,
    clientNote: clientNote ?? null,
  });

  if (!result.ok) {
    const messages = {
      trainer_not_found: "ไม่พบเทรนเนอร์นี้หรือยังไม่เปิดรับจอง",
      overlap: "เวลานี้ถูกจองแล้ว กรุณาเลือกเวลาอื่น",
      unknown: "จองไม่สำเร็จ กรุณาลองอีกครั้ง",
    } as const;
    return { status: "error", message: messages[result.reason] };
  }

  // Chat opens with the booking — land the client in the new thread.
  redirect(`/chat/${result.conversationId}`);
}
