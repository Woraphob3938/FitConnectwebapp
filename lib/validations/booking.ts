import { z } from "zod";

/**
 * Booking input — the client picks date + start time + duration; price and
 * slot validity are determined server-side only (arch §5.9, §42).
 */
export const createBookingSchema = z.object({
  trainerProfileId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "รูปแบบวันที่ไม่ถูกต้อง"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "รูปแบบเวลาไม่ถูกต้อง"),
  durationHours: z.union([z.literal(1), z.literal(1.5), z.literal(2)]),
  clientNote: z.string().max(1000).nullish(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
