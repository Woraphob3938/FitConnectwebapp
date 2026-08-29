import type { Metadata } from "next";
import { AuthView, authLocalization } from "@neondatabase/auth-ui";
import {
  AuthCardShell,
  authViewClassNames,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";

export const metadata: Metadata = {
  title: "ลืมรหัสผ่าน",
  description: "ขอลิงก์รีเซ็ตรหัสผ่านสำหรับบัญชี FitConnect ของคุณ",
};

const localization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  FORGOT_PASSWORD: "ลืมรหัสผ่าน",
  FORGOT_PASSWORD_DESCRIPTION: "กรอกอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน",
  FORGOT_PASSWORD_ACTION: "ส่งลิงก์รีเซ็ตรหัสผ่าน",
  FORGOT_PASSWORD_EMAIL: "ตรวจสอบอีเมลของคุณเพื่อกดลิงก์รีเซ็ตรหัสผ่าน",
  GO_BACK: "ย้อนกลับ",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมล",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCardShell>
      <AuthView
        path="forgot-password"
        localization={localization}
        className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
        classNames={authViewClassNames}
      />
    </AuthCardShell>
  );
}