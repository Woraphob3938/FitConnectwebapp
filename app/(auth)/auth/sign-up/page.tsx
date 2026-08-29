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
      <AuthView
        path="sign-up"
        localization={localization}
        className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
        classNames={authViewClassNames}
      />
    </AuthCardShell>
  );
}