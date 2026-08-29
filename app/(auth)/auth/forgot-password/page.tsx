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
  FORGOT_PASSWORD_DESCRIPTION: "กรอกอีเมลของคุณเพื่อรับลิงก์สำหรับตั้งรหัสผ่านใหม่",
  FORGOT_PASSWORD_ACTION: "ส่งลิงก์รีเซ็ตรหัสผ่าน",
  FORGOT_PASSWORD_EMAIL: "ระบบได้ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องข้อความ",
  GO_BACK: "ย้อนกลับไปหน้าเข้าสู่ระบบ",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมลที่ใช้สมัครบัญชี (เช่น name@example.com)",
  INVALID_EMAIL: "รูปแบบอีเมลไม่ถูกต้อง กรุณากรอกในรูปแบบ name@example.com",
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