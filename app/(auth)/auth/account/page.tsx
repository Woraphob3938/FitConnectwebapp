import type { Metadata } from "next";
import { AccountView, authLocalization } from "@neondatabase/auth-ui";
import {
  AuthCardShell,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";

export const metadata: Metadata = {
  title: "จัดการบัญชี",
  description: "จัดการบัญชีและเซสชันการเข้าสู่ระบบของคุณบน FitConnect",
};

const localization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  ACCOUNT: "บัญชี",
  ACCOUNTS: "บัญชี",
  ACCOUNTS_DESCRIPTION: "จัดการบัญชีที่เข้าสู่ระบบอยู่ในปัจจุบัน",
  ACCOUNTS_INSTRUCTIONS: "เข้าสู่ระบบด้วยบัญชีเพิ่มเติม",
  AVATAR: "รูปโปรไฟล์",
  AVATAR_DESCRIPTION: "คลิกที่รูปเพื่ออัปโหลดรูปจากไฟล์ของคุณ",
  AVATAR_INSTRUCTIONS: "รูปโปรไฟล์ไม่จำเป็น แต่แนะนำให้ใส่ไว้",
  SESSIONS: "เซสชัน",
  SESSIONS_DESCRIPTION: "จัดการเซสชันที่ใช้งานอยู่และเพิกถอนการเข้าถึง",
  CURRENT_SESSION: "เซสชันปัจจุบัน",
  REVOKE: "เพิกถอน",
  SIGN_OUT: "ออกจากระบบ",
  CHANGE_PASSWORD: "เปลี่ยนรหัสผ่าน",
  CHANGE_PASSWORD_DESCRIPTION: "กรอกรหัสผ่านปัจจุบันและรหัสผ่านใหม่",
  CHANGE_PASSWORD_INSTRUCTIONS: "กรุณาใช้อย่างน้อย 8 ตัวอักษร",
  CHANGE_PASSWORD_SUCCESS: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว",
  DELETE_ACCOUNT: "ลบบัญชี",
  DELETE_ACCOUNT_DESCRIPTION:
    "ลบบัญชีและข้อมูลทั้งหมดอย่างถาวร การกระทำนี้ย้อนกลับไม่ได้ กรุณาดำเนินการด้วยความระมัดระวัง",
  DELETE_ACCOUNT_INSTRUCTIONS: "กรุณายืนยันการลบบัญชี การกระทำนี้ย้อนกลับไม่ได้",
  EMAIL: "อีเมล",
  EMAIL_REQUIRED: "กรุณากรอกอีเมล",
  NAME: "ชื่อ",
  CANCEL: "ยกเลิก",
  UPDATE: "บันทึก",
  CONTINUE: "ดำเนินการต่อ",
  DONE: "เสร็จสิ้น",
};

export default function AccountPage() {
  return (
    <AuthCardShell wide>
      <AccountView localization={localization} className="w-full max-w-2xl" />
    </AuthCardShell>
  );
}