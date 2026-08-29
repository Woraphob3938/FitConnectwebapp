import type { Metadata } from "next";
import { AuthView, authLocalization } from "@neondatabase/auth-ui";
import {
  AuthCardShell,
  authViewClassNames,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";

export const metadata: Metadata = {
  title: "สมัครสมาชิก",
  description: "สมัครสมาชิก FitConnect เพื่อค้นหาเทรนเนอร์และบันทึกกิจกรรมของคุณ",
};

const localization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  SIGN_UP: "สมัครสมาชิก",
  SIGN_UP_DESCRIPTION: "กรอกข้อมูลเพื่อสร้างบัญชี FitConnect ของคุณ",
  SIGN_UP_ACTION: "สมัครสมาชิก",
  ALREADY_HAVE_AN_ACCOUNT: "มีบัญชีอยู่แล้ว?",
  SIGN_IN: "เข้าสู่ระบบ",
  NAME: "ชื่อ–นามสกุล",
  NAME_PLACEHOLDER: "ชื่อ–นามสกุล",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมล",
  PASSWORD: "รหัสผ่าน",
  PASSWORD_PLACEHOLDER: "กรอกรหัสผ่าน",
  PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่าน",
  CONFIRM_PASSWORD: "ยืนยันรหัสผ่าน",
  CONFIRM_PASSWORD_PLACEHOLDER: "ยืนยันรหัสผ่าน",
  CONFIRM_PASSWORD_REQUIRED: "กรุณายืนยันรหัสผ่าน",
  PASSWORDS_DO_NOT_MATCH: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
};

export default function SignUpPage() {
  return (
    <AuthCardShell>
      {/* Registration Notice & Conditions Alert */}
      <div className="mb-6 rounded-xl border border-brand/20 bg-brand-tint/60 p-4 text-xs leading-relaxed text-ink sm:text-sm">
        <div className="flex items-center gap-2 font-bold text-brand">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="size-4 shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <span>ข้อแนะนำและเงื่อนไขการสมัครสมาชิก</span>
        </div>
        <ul className="mt-2.5 space-y-1.5 text-xs text-ink-muted sm:text-xs">
          <li className="flex items-start gap-1.5">
            <span className="text-brand font-bold">•</span>
            <span>
              <strong className="text-ink font-semibold">ความปลอดภัย:</strong> กำหนดรหัสผ่านอย่างน้อย 8 ตัวอักษร แนะนำให้มีทั้งตัวอักษรและตัวเลข
            </span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-brand font-bold">•</span>
            <span>
              <strong className="text-ink font-semibold">อีเมลจริง:</strong> ใช้อีเมลที่ติดต่อได้จริงเพื่อรับการแจ้งเตือนคลาสและการชำระเงิน
            </span>
          </li>
          <li className="flex items-start gap-1.5">
            <span className="text-brand font-bold">•</span>
            <span>
              <strong className="text-ink font-semibold">สำหรับเทรนเนอร์:</strong> หลังจากสมัครสมาชิก สามารถยื่นเอกสารยืนยันตัวตนและใบรับรองในระบบได้ทันที
            </span>
          </li>
        </ul>
      </div>

      <AuthView
        path="sign-up"
        localization={localization}
        className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
        classNames={authViewClassNames}
      />

      {/* Terms & Conditions Notice */}
      <div className="mt-6 border-t border-line/60 pt-4 text-center text-xs text-ink-muted">
        การกดปุ่มสมัครสมาชิก แสดงว่าท่านยอมรับ{" "}
        <span className="font-medium text-ink">ข้อกำหนดการให้บริการ</span> และ{" "}
        <span className="font-medium text-ink">นโยบายความเป็นส่วนตัว</span> ของ FitConnect
      </div>
    </AuthCardShell>
  );
}