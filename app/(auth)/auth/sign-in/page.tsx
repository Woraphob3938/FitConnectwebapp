import type { Metadata } from "next";
import Link from "next/link";
import { AuthView, authLocalization } from "@neondatabase/auth-ui";
import {
  authViewClassNames,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";
import BrandLogo from "@/components/ui/brand-logo";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ",
  description: "เข้าสู่ระบบ FitConnect เพื่อจัดการโปรไฟล์ การจอง และกิจกรรมของคุณ",
};

const localization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  SIGN_IN: "เข้าสู่ระบบ",
  SIGN_IN_DESCRIPTION: "กรอกอีเมลและรหัสผ่านเพื่อเข้าสู่บัญชี FitConnect ของคุณ",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมลที่ใช้สมัครบัญชี (เช่น name@example.com)",
  INVALID_EMAIL:
    "รูปแบบอีเมลไม่ถูกต้อง — กรุณากรอกในรูปแบบ name@example.com (ต้องมี @ และชื่อโดเมน)",
  PASSWORD: "รหัสผ่าน",
  PASSWORD_PLACEHOLDER: "กรอกรหัสผ่านของคุณ",
  PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่าน (ความยาวอย่างน้อย 8 ตัวอักษร)",
  FORGOT_PASSWORD_LINK: "ลืมรหัสผ่าน?",
  SIGN_IN_ACTION: "เข้าสู่ระบบ",
  DONT_HAVE_AN_ACCOUNT: "ยังไม่มีบัญชี?",
  SIGN_UP: "สมัครสมาชิก",
  IS_INVALID: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีเมลและรหัสผ่านอีกครั้ง",
  INVALID_EMAIL_OR_PASSWORD:
    "อีเมลหรือรหัสผ่านไม่ถูกต้อง — กรุณาตรวจสอบการสะกด, ตัวพิมพ์เล็ก-ใหญ่ หรือกด 'ลืมรหัสผ่าน?' ด้านล่างเพื่อตั้งรหัสใหม่",
  USER_NOT_FOUND:
    "ไม่พบบัญชีนี้ในระบบ — กรุณาตรวจสอบอีเมลที่ใช้สมัคร หรือกด 'สมัครสมาชิก' ด้านล่าง",
};

const reasons = [
  "บันทึกเทรนเนอร์ที่สนใจไว้ดูภายหลัง",
  "ติดตามการจองและกิจกรรมได้ในที่เดียว",
  "จัดการข้อมูลบัญชีของคุณได้สะดวก",
];

export default function SignInPage() {
  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden bg-brand p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link
          href="/"
          className="w-fit focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white bg-white/95 rounded-xl px-3 py-1.5 shadow-sm"
        >
          <BrandLogo height={32} />
        </Link>
        <div className="my-16">
          <h1 className="text-4xl font-bold tracking-tight">กลับมาทำเป้าหมายให้สำเร็จ</h1>
          <p className="mt-4 text-lg leading-8 text-green-50">
            เข้าสู่ระบบเพื่อค้นหาเทรนเนอร์และจัดการทุกอย่างที่เกี่ยวกับการฝึกของคุณ
          </p>
        </div>
        <ul className="space-y-4 border-t border-white/25 pt-6 text-sm text-green-50">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="mt-0.5 size-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m8.5 12 2.25 2.25 4.75-5" />
              </svg>
              {reason}
            </li>
          ))}
        </ul>
      </aside>

      <div className="p-6 sm:p-10 lg:p-12">
        <Link
          href="/"
          className="mb-10 inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand lg:hidden"
        >
          <BrandLogo height={36} />
        </Link>

        <AuthView
          path="sign-in"
          localization={localization}
          className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
          classNames={authViewClassNames}
        />

        {/* Format & Troubleshooting Checklist */}
        <div className="mt-6 rounded-xl border border-line bg-surface-muted p-4 text-xs leading-relaxed text-ink-muted">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="size-4 shrink-0 text-brand"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span>ข้อแนะนำในการกรอกข้อมูลและการแก้ไขเมื่อเข้าไม่ได้:</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">อีเมล:</strong> กรอกอีเมลที่ใช้สมัคร เช่น{" "}
                <code className="rounded bg-background px-1 py-0.5 font-mono text-[11px] text-ink border border-line">
                  name@example.com
                </code>{" "}
                (ต้องมี @ และไม่มีการเว้นวรรค)
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">รหัสผ่าน:</strong> อย่างน้อย 8 ตัวอักษร
                และระบบแยกตัวพิมพ์เล็ก–ใหญ่ (ระวังเปิดปุ่ม Caps Lock ค้างไว้)
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">กรณีลืมรหัสผ่าน:</strong> สามารถกดลิงก์{" "}
                <span className="font-semibold text-brand">“ลืมรหัสผ่าน?”</span> เพื่อรับอีเมลตั้งรหัสผ่านใหม่
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
