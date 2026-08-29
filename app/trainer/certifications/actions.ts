"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/server";
import { certificateSubmissionSchema } from "@/lib/certifications";
import {
  getCertificateActor,
  submitTrainerCertification,
} from "@/lib/db/queries/certifications";

type Field =
  | "name"
  | "issuer"
  | "credentialNumber"
  | "credentialUrl"
  | "issuedOn"
  | "expiresOn";

export type CertificateFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<Field, string[]>>;
};

export async function submitCertificationAction(
  _previousState: CertificateFormState,
  formData: FormData,
): Promise<CertificateFormState> {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return { status: "error", message: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง" };
  }

  const actor = await getCertificateActor(session.user.id);
  if (!actor || actor.isBanned || actor.role !== "trainer" || !actor.trainerProfileId) {
    return { status: "error", message: "บัญชีนี้ไม่มีสิทธิ์ยื่นใบรับรองเทรนเนอร์" };
  }

  const result = certificateSubmissionSchema.safeParse({
    name: formData.get("name"),
    issuer: formData.get("issuer"),
    credentialNumber: formData.get("credentialNumber"),
    credentialUrl: formData.get("credentialUrl"),
    issuedOn: formData.get("issuedOn"),
    expiresOn: formData.get("expiresOn"),
  });

  if (!result.success) {
    return {
      status: "error",
      message: "ตรวจสอบข้อมูลที่กรอกแล้วลองอีกครั้ง",
      errors: result.error.flatten().fieldErrors,
    };
  }

  await submitTrainerCertification(actor.trainerProfileId, result.data);
  revalidatePath("/trainer/certifications");
  revalidatePath("/profile");

  return {
    status: "success",
    message: "ส่งใบรับรองแล้ว ทีมงานจะตรวจสอบก่อนแสดงบนโปรไฟล์",
  };
}
