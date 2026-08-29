"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/server";
import { updateOwnProfile } from "@/lib/db/queries/profiles";
import { profileInputSchema } from "@/lib/profile";

export type ProfileFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<"displayName" | "avatarUrl" | "phone", string[]>>;
};

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return { status: "error", message: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง" };
  }

  const result = profileInputSchema.safeParse({
    displayName: formData.get("displayName"),
    avatarUrl: formData.get("avatarUrl"),
    phone: formData.get("phone"),
  });

  if (!result.success) {
    return {
      status: "error",
      message: "ตรวจสอบข้อมูลที่กรอกแล้วลองอีกครั้ง",
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await updateOwnProfile(session.user.id, result.data);
    revalidatePath("/profile");
    revalidatePath("/profiles/[id]", "page");
    revalidatePath("/trainers/[slug]", "page");
    return { status: "success", message: "บันทึกข้อมูลเรียบร้อย" };
  } catch {
    return {
      status: "error",
      message: "บันทึกไม่สำเร็จ เบอร์โทรนี้อาจถูกใช้แล้ว กรุณาลองอีกครั้ง",
    };
  }
}
