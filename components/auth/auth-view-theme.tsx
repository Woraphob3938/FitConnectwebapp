import Link from "next/link";
import type { ReactNode } from "react";
import type { AuthLocalization } from "@neondatabase/auth-ui";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/ui/brand-logo";

/**
 * Thai error + fallback strings shared by every auth view.
 * Only overrides — pages spread `...authLocalization` (English defaults) first.
 */
export const thaiErrorLocalization: Partial<AuthLocalization> = {
  IS_INVALID: "ไม่ถูกต้อง",
  IS_REQUIRED: "จำเป็นต้องกรอก",
  UNEXPECTED_ERROR: "เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองอีกครั้ง",
  INVALID_EMAIL_OR_PASSWORD: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  INVALID_EMAIL: "รูปแบบอีเมลไม่ถูกต้อง",
  USER_NOT_FOUND: "ไม่พบบัญชีนี้ในระบบ",
  INVALID_PASSWORD: "รหัสผ่านไม่ถูกต้อง",
  PASSWORD_TOO_SHORT: "รหัสผ่านสั้นเกินไป",
  PASSWORD_TOO_LONG: "รหัสผ่านยาวเกินไป",
  PASSWORD_COMPROMISED:
    "รหัสผ่านนี้ปรากฏในข้อมูลที่ถูกละเมิด กรุณาใช้รหัสผ่านอื่น",
  TOO_MANY_ATTEMPTS: "พยายามหลายครั้งเกินไป กรุณาลองอีกครั้งภายหลัง",
  EMAIL_NOT_VERIFIED: "อีเมลยังไม่ได้รับการยืนยัน",
  EMAIL_VERIFICATION_REQUIRED: "กรุณายืนยันอีเมลก่อนเข้าใช้งาน",
  USERNAME_IS_ALREADY_TAKEN: "ชื่อผู้ใช้นี้ถูกใช้แล้ว กรุณาลองใหม่",
  FAILED_TO_UPDATE_USER: "บันทึกข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง",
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
    input: "h-12 rounded-lg border-line bg-background px-4 text-base shadow-none",
    primaryButton:
      "h-12 rounded-lg bg-brand text-base font-semibold text-white hover:bg-brand-bright",
    forgotPasswordLink:
      "font-medium text-brand underline-offset-4 hover:text-brand-bright",
  },
  footer: "mt-7 border-t border-line px-0 pt-6",
  footerLink: "font-medium text-brand underline-offset-4 hover:text-brand-bright",
} as const;

/**
 * White card shell used by the simple auth pages (sign-up, forgot/reset
 * password, account) so they match the sign-in card. `wide` widens the card
 * for the account management view.
 */
export function AuthCardShell({
  wide,
  children,
}: {
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full", wide ? "max-w-3xl" : "max-w-md")}>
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