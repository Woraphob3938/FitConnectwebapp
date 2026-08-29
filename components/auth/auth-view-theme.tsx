import Link from "next/link";
import type { ReactNode } from "react";
import type { AuthLocalization } from "@neondatabase/auth-ui";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/ui/brand-logo";

/**
 * Thai error + fallback strings shared by every auth view.
 * Only overrides — pages spread `...authLocalization` (English defaults) first.
 * Enhanced with clear, actionable instructions on how to fix each error.
 */
export const thaiErrorLocalization: Partial<AuthLocalization> = {
  IS_INVALID: "รูปแบบข้อมูลไม่ถูกต้อง กรุณาตรวจสอบและกรอกใหม่อีกครั้ง",
  IS_REQUIRED: "จำเป็นต้องกรอกข้อมูลในช่องนี้",
  UNEXPECTED_ERROR:
    "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาตรวจสอบสัญญาณอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง",
  INVALID_EMAIL_OR_PASSWORD:
    "อีเมลหรือรหัสผ่านไม่ถูกต้อง — กรุณาตรวจสอบการสะกด, ตัวพิมพ์เล็ก-ใหญ่ หรือกด 'ลืมรหัสผ่าน?' เพื่อตั้งรหัสใหม่",
  INVALID_EMAIL:
    "รูปแบบอีเมลไม่ถูกต้อง — กรุณากรอกในรูปแบบ name@example.com (ต้องมีเครื่องหมาย @ และชื่อโดเมน)",
  USER_NOT_FOUND:
    "ไม่พบบัญชีนี้ในระบบ — กรุณาตรวจสอบอีเมลที่ใช้สมัคร หรือกด 'สมัครสมาชิก' หากยังไม่มีบัญชี",
  USER_ALREADY_EXISTS:
    "อีเมลนี้มีบัญชีในระบบแล้ว — กรุณากด 'เข้าสู่ระบบ' ด้านล่าง หรือใช้อีเมลอื่นในการสมัคร",
  FAILED_TO_CREATE_USER:
    "ไม่สามารถสร้างบัญชีได้ในขณะนี้ กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง",
  ACCOUNT_NOT_FOUND:
    "ไม่พบบัญชีนี้ในระบบ — กรุณาตรวจสอบอีเมล หรือกด 'สมัครสมาชิก'",
  INVALID_PASSWORD:
    "รหัสผ่านไม่ถูกต้อง — กรุณาตรวจสอบตัวพิมพ์เล็ก-ใหญ่ (Caps Lock) หรือกด 'ลืมรหัสผ่าน?' เพื่อรีเซ็ตรหัสผ่านใหม่",
  PASSWORD_TOO_SHORT: "รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษรขึ้นไป",
  PASSWORD_TOO_LONG: "รหัสผ่านยาวเกินกำหนด (ไม่เกิน 128 ตัวอักษร)",
  PASSWORD_COMPROMISED:
    "รหัสผ่านนี้มีความเสี่ยงสูง กรุณากด 'ลืมรหัสผ่าน?' เพื่อเปลี่ยนเป็นรหัสผ่านที่ปลอดภัย",
  TOO_MANY_ATTEMPTS:
    "พยายามเข้าสู่ระบบผิดหลายครั้งเกินไป — เพื่อความปลอดภัย กรุณารอสักครู่ (1-2 นาที) แล้วลองใหม่อีกครั้ง หรือใช้เมนูลืมรหัสผ่าน",
  EMAIL_NOT_VERIFIED:
    "อีเมลนี้ยังไม่ได้รับการยืนยัน — กรุณาตรวจสอบกล่องจดหมายของคุณและกดยืนยันเพื่อเปิดใช้งานบัญชี",
  EMAIL_VERIFICATION_REQUIRED: "จำเป็นต้องยืนยันอีเมลก่อนเข้าสู่ระบบ",
  USERNAME_IS_ALREADY_TAKEN: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น",
  FAILED_TO_UPDATE_USER: "บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  NAME: "ชื่อ–นามสกุล",
  NAME_PLACEHOLDER: "ชื่อ–นามสกุล (เช่น สมชาย ใจดี)",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมลที่ใช้สมัครบัญชี (เช่น name@example.com)",
  PASSWORD: "รหัสผ่าน",
  PASSWORD_PLACEHOLDER: "กำหนดรหัสผ่าน (อย่างน้อย 8 ตัวอักษร)",
  PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่าน (ความยาวอย่างน้อย 8 ตัวอักษร)",
  CONFIRM_PASSWORD_REQUIRED: "กรุณายืนยันรหัสผ่านให้ตรงกัน",
  PASSWORDS_DO_NOT_MATCH:
    "รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบและกรอกใหม่อีกครั้ง",
};

/**
 * Shared AuthView classNames — matches the sign-in page styling so all auth
 * screens feel like one design system (FitConnect green, h-12 inputs).
 */
export const authViewClassNames = {
  header: "px-0 pb-8",
  title: "text-3xl font-bold tracking-tight text-ink",
  description: "mt-2 max-w-sm text-base leading-7 text-ink-muted",
  content: "px-0",
  form: {
    base: "gap-5",
    label: "text-sm font-medium text-ink",
    input: "h-12 rounded-lg border-line bg-background px-4 text-base shadow-none focus-visible:border-brand focus-visible:ring-1 focus-visible:ring-brand",
    error: "text-xs font-medium text-danger mt-1.5 leading-snug",
    primaryButton:
      "h-12 rounded-lg bg-brand text-base font-semibold text-white hover:bg-brand-bright transition-colors cursor-pointer",
    forgotPasswordLink:
      "font-medium text-brand underline-offset-4 hover:text-brand-bright",
  },
  footer: "mt-7 border-t border-line px-0 pt-6",
  footerLink: "font-medium text-brand underline-offset-4 hover:text-brand-bright",
} as const;

/**
 * White card shell used by the simple auth pages (sign-up, forgot/reset
 * password, account) so they match the sign-in card. `wide` or `size` adjusts
 * the maximum width.
 */
export function AuthCardShell({
  wide,
  size,
  className,
  children,
}: {
  wide?: boolean;
  size?: "md" | "lg" | "xl" | "wide";
  className?: string;
  children: ReactNode;
}) {
  const sizeClass =
    size === "xl"
      ? "max-w-xl"
      : size === "lg"
        ? "max-w-lg"
        : size === "wide" || wide
          ? "max-w-3xl"
          : "max-w-md";

  return (
    <div className={cn("mx-auto w-full", sizeClass, className)}>
      <Link
        href="/"
        className="mb-8 inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        <BrandLogo height={36} />
      </Link>
      <div className="rounded-2xl border border-line bg-background p-6 sm:p-10">
        {children}
      </div>
    </div>
  );
}