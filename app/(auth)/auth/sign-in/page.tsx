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
  SIGN_IN_DESCRIPTION: "กรอกอีเมลและรหัสผ่านเพื่อเข้าสู่บัญชีของคุณ",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  PASSWORD: "รหัสผ่าน",
  PASSWORD_PLACEHOLDER: "กรอกรหัสผ่าน",
  FORGOT_PASSWORD_LINK: "ลืมรหัสผ่าน?",
  SIGN_IN_ACTION: "เข้าสู่ระบบ",
  DONT_HAVE_AN_ACCOUNT: "ยังไม่มีบัญชี?",
  SIGN_UP: "สมัครสมาชิก",
  IS_INVALID: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่าน",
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
      </div>
    </div>
  );
}
