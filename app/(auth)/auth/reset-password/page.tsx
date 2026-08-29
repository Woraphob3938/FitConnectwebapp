import type { Metadata } from "next";
import { AuthView, authLocalization } from "@neondatabase/auth-ui";
import {
  AuthCardShell,
  authViewClassNames,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";

export const metadata: Metadata = {
  title: "รีเซ็ตรหัสผ่าน",
  description: "ตั้งรหัสผ่านใหม่สำหรับบัญชี FitConnect ของคุณ",
};

const localization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  RESET_PASSWORD: "รีเซ็ตรหัสผ่าน",
  RESET_PASSWORD_DESCRIPTION: "ตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ",
  RESET_PASSWORD_ACTION: "บันทึกรหัสผ่านใหม่",
  RESET_PASSWORD_SUCCESS: "รีเซ็ตรหัสผ่านสำเร็จแล้ว",
  NEW_PASSWORD: "รหัสผ่านใหม่",
  NEW_PASSWORD_PLACEHOLDER: "รหัสผ่านใหม่",
  NEW_PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่านใหม่",
  CONFIRM_PASSWORD: "ยืนยันรหัสผ่าน",
  CONFIRM_PASSWORD_PLACEHOLDER: "ยืนยันรหัสผ่าน",
  CONFIRM_PASSWORD_REQUIRED: "กรุณายืนยันรหัสผ่าน",
  PASSWORDS_DO_NOT_MATCH: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
};

export default function ResetPasswordPage() {
  return (
    <AuthCardShell>
      <AuthView
        path="reset-password"
        localization={localization}
        className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
        classNames={authViewClassNames}
      />
    </AuthCardShell>
  );
}