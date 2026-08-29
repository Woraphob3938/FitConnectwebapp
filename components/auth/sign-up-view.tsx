"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { AuthView, authLocalization } from "@neondatabase/auth-ui";
import {
  authViewClassNames,
  thaiErrorLocalization,
} from "@/components/auth/auth-view-theme";
import { cn } from "@/lib/utils";

type SignupRole = "user" | "trainer";

const baseLocalization = {
  ...authLocalization,
  ...thaiErrorLocalization,
  ALREADY_HAVE_AN_ACCOUNT: "มีบัญชีอยู่แล้ว?",
  SIGN_IN: "เข้าสู่ระบบ",
  NAME: "ชื่อ–นามสกุล",
  NAME_PLACEHOLDER: "ชื่อ–นามสกุล",
  EMAIL: "อีเมล",
  EMAIL_PLACEHOLDER: "name@example.com",
  EMAIL_REQUIRED: "กรุณากรอกอีเมล",
  PASSWORD: "รหัสผ่าน",
  PASSWORD_PLACEHOLDER: "กำหนดรหัสผ่าน (อย่างน้อย 8 ตัวอักษร)",
  PASSWORD_REQUIRED: "กรุณากรอกรหัสผ่าน",
  CONFIRM_PASSWORD: "ยืนยันรหัสผ่าน",
  CONFIRM_PASSWORD_PLACEHOLDER: "ยืนยันรหัสผ่านอีกครั้ง",
  CONFIRM_PASSWORD_REQUIRED: "กรุณายืนยันรหัสผ่าน",
  PASSWORDS_DO_NOT_MATCH: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
};

export default function SignUpView() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "trainer" ? "trainer" : "user";
  const [role, setRole] = useState<SignupRole>(initialRole);
  const [, startTransition] = useTransition();

  const handleSelectRole = (newRole: SignupRole) => {
    setRole(newRole);
    // Persist role choice in cookie for server-side profile role initialization
    if (typeof document !== "undefined") {
      document.cookie = `fc_signup_role=${newRole}; path=/; max-age=86400; SameSite=Lax`;
    }
    // Update URL query param smoothly
    startTransition(() => {
      const url = new URL(window.location.href);
      url.searchParams.set("role", newRole);
      window.history.replaceState(null, "", url.toString());
    });
  };

  useEffect(() => {
    // Initial cookie sync
    if (typeof document !== "undefined") {
      document.cookie = `fc_signup_role=${role}; path=/; max-age=86400; SameSite=Lax`;
    }
  }, [role]);

  const localization = {
    ...baseLocalization,
    SIGN_UP: role === "trainer" ? "สมัครสมาชิกสำหรับเทรนเนอร์" : "สมัครสมาชิกสำหรับลูกค้า",
    SIGN_UP_DESCRIPTION:
      role === "trainer"
        ? "กรอกข้อมูลเพื่อสร้างบัญชีเทรนเนอร์และเริ่มต้นรับงานบน FitConnect"
        : "กรอกข้อมูลเพื่อสร้างบัญชีลูกค้าและเริ่มต้นค้นหาเทรนเนอร์ของคุณ",
    SIGN_UP_ACTION:
      role === "trainer" ? "สมัครสมาชิกเป็นเทรนเนอร์" : "สมัครสมาชิกเป็นลูกค้า",
  };

  return (
    <div className="space-y-6">
      {/* Role Selection Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          สร้างบัญชี FitConnect
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          เลือกประเภทการสมัครที่ตรงกับเป้าหมายการใช้งานของคุณ
        </p>
      </div>

      {/* Role Selector: 2 Buttons (ลูกค้า & เทรนเนอร์) */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          ประเภทบัญชีผู้ใช้งาน
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Button 1: ลูกค้า (Client) */}
          <button
            type="button"
            role="radio"
            aria-checked={role === "user"}
            onClick={() => handleSelectRole("user")}
            className={cn(
              "group relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer",
              role === "user"
                ? "border-brand bg-brand-tint shadow-xs"
                : "border-line bg-background hover:border-brand/40 hover:bg-surface-muted/60",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl text-xl transition-colors",
                    role === "user"
                      ? "bg-brand text-white shadow-xs"
                      : "bg-surface-muted text-ink group-hover:bg-brand/10 group-hover:text-brand",
                  )}
                >
                  🏃
                </span>
                <div>
                  <span className="block text-base font-bold text-ink">ลูกค้า</span>
                  <span className="block text-xs text-ink-muted">ผู้ใช้ทั่วไป / ผู้เรียน</span>
                </div>
              </div>

              {/* Status Indicator */}
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                  role === "user"
                    ? "bg-brand text-white"
                    : "border border-line bg-background text-transparent",
                )}
              >
                ✓
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              ค้นหา เปรียบเทียบ และจองเทรนเนอร์ที่ตรงใจ พร้อมบันทึกกิจกรรมสุขภาพ
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                ค้นหาเทรนเนอร์
              </span>
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                จองคลาส 1:1
              </span>
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                บันทึก GPS
              </span>
            </div>
          </button>

          {/* Button 2: เทรนเนอร์ (Trainer) */}
          <button
            type="button"
            role="radio"
            aria-checked={role === "trainer"}
            onClick={() => handleSelectRole("trainer")}
            className={cn(
              "group relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer",
              role === "trainer"
                ? "border-brand bg-brand-tint shadow-xs"
                : "border-line bg-background hover:border-brand/40 hover:bg-surface-muted/60",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl text-xl transition-colors",
                    role === "trainer"
                      ? "bg-brand text-white shadow-xs"
                      : "bg-surface-muted text-ink group-hover:bg-brand/10 group-hover:text-brand",
                  )}
                >
                  🏋️
                </span>
                <div>
                  <span className="block text-base font-bold text-ink">เทรนเนอร์</span>
                  <span className="block text-xs text-ink-muted">ผู้ฝึกสอนส่วนบุคคล</span>
                </div>
              </div>

              {/* Status Indicator */}
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                  role === "trainer"
                    ? "bg-brand text-white"
                    : "border border-line bg-background text-transparent",
                )}
              >
                ✓
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              สร้างโปรไฟล์ รับงานสอน จัดการตารางนัดหมาย และยื่นเอกสารรับรอง
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                เปิดรับงานสอน
              </span>
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                ยื่นใบรับรอง
              </span>
              <span className="rounded-md bg-background/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-line/60">
                แดชบอร์ด
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Dynamic Role Guidance & Notice Card */}
      <div
        className={cn(
          "rounded-xl border p-4 text-xs leading-relaxed sm:text-sm transition-colors",
          role === "trainer"
            ? "border-brand/30 bg-brand-tint-soft"
            : "border-brand/20 bg-brand-tint/60",
        )}
      >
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
          <span>
            {role === "trainer"
              ? "คำแนะนำสำหรับการสมัครเป็นเทรนเนอร์"
              : "คำแนะนำและสิทธิประโยชน์สำหรับลูกค้า"}
          </span>
        </div>

        {role === "trainer" ? (
          <ul className="mt-2.5 space-y-1.5 text-xs text-ink-muted">
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">สร้างโปรไฟล์มืออาชีพ:</strong>{" "}
                หลังสร้างบัญชี คุณจะสามารถตั้งค่าเรตราคา ความถนัด และประวัติการทำงานได้ทันที
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">ยื่นเอกสารยืนยันตัวตน:</strong>{" "}
                สามารถอัปโหลดใบรับรอง (Certificate) เพื่อรับเครื่องหมาย Verified สร้างความน่าเชื่อถือ
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">ความปลอดภัยบัญชี:</strong>{" "}
                รหัสผ่านอย่างน้อย 8 ตัวอักษร และใช้อีเมลที่ติดต่อได้จริงเพื่อรับการแจ้งเตือนคำขอจอง
              </span>
            </li>
          </ul>
        ) : (
          <ul className="mt-2.5 space-y-1.5 text-xs text-ink-muted">
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">ค้นหาเทรนเนอร์คุณภาพ:</strong>{" "}
                เลือกดูเทรนเนอร์ที่ผ่านการตรวจสอบเอกสารและรีวิวจากผู้เรียนจริง
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">แชทและนัดหมายสะดวก:</strong>{" "}
                พูดคุยสอบถามรายละเอียดก่อนจอง พร้อมระบบจัดการตารางเวลาที่ชัดเจน
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="font-bold text-brand">•</span>
              <span>
                <strong className="font-semibold text-ink">ความปลอดภัย:</strong>{" "}
                รหัสผ่านอย่างน้อย 8 ตัวอักษร แนะนำให้มีทั้งตัวอักษรและตัวเลข
              </span>
            </li>
          </ul>
        )}
      </div>

      {/* Neon Auth View Form */}
      <AuthView
        key={role}
        path="sign-up"
        localization={localization}
        className="max-w-none gap-0 border-0 bg-transparent py-0 shadow-none"
        classNames={{
          ...authViewClassNames,
          header: "hidden", // We provide our own role-aware header above
        }}
      />

      {/* Terms & Conditions Notice */}
      <div className="mt-6 border-t border-line/60 pt-4 text-center text-xs text-ink-muted">
        การกดปุ่มสมัครสมาชิก แสดงว่าท่านยอมรับ{" "}
        <span className="font-medium text-ink">ข้อกำหนดการให้บริการ</span> และ{" "}
        <span className="font-medium text-ink">นโยบายความเป็นส่วนตัว</span> ของ FitConnect
      </div>
    </div>
  );
}
