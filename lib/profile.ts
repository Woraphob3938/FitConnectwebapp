import { z } from "zod";

function isWebUrl(value: string) {
  if (value === "") return true;
  if (value.startsWith("/uploads/") || value.startsWith("/")) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export const profileInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "กรุณากรอกชื่อที่แสดง")
    .max(100, "ชื่อที่แสดงต้องไม่เกิน 100 ตัวอักษร"),
  avatarUrl: z
    .string()
    .trim()
    .max(2048, "ลิงก์รูปยาวเกินไป")
    .refine(isWebUrl, "กรุณาใช้ลิงก์ที่ขึ้นต้นด้วย http หรือ https")
    .transform((value) => value || null),
  phone: z
    .string()
    .trim()
    .max(30, "เบอร์โทรศัพท์ยาวเกินไป")
    .refine(
      (value) => value === "" || /^[+\d][\d\s()-]{6,29}$/.test(value),
      "กรุณาตรวจสอบรูปแบบเบอร์โทรศัพท์",
    )
    .transform((value) => value || null),
});

type PublicProfile = {
  id: string;
  role: "user" | "trainer" | "admin";
  trainerSlug?: string | null;
  trainerStatus?: "draft" | "pending_review" | "active" | "suspended" | null;
};

export function publicProfilePath(profile: PublicProfile): string | null {
  if (profile.role === "user") return `/profiles/${encodeURIComponent(profile.id)}`;
  if (
    profile.role === "trainer" &&
    profile.trainerStatus === "active" &&
    profile.trainerSlug
  ) {
    return `/trainers/${profile.trainerSlug}`;
  }
  return null;
}
