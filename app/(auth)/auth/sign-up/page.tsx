import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardShell } from "@/components/auth/auth-view-theme";
import SignUpView from "@/components/auth/sign-up-view";

export const metadata: Metadata = {
  title: "สมัครสมาชิก | FitConnect",
  description:
    "สมัครสมาชิก FitConnect เพื่อค้นหาเทรนเนอร์ส่วนบุคคลหรือสร้างโปรไฟล์ผู้ฝึกสอน",
};

export default function SignUpPage() {
  return (
    <AuthCardShell size="lg">
      <Suspense
        fallback={
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="size-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
          </div>
        }
      >
        <SignUpView />
      </Suspense>
    </AuthCardShell>
  );
}