"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { reviewDecisionSchema } from "@/lib/certifications";
import {
  getCertificateActor,
  reviewCertification,
} from "@/lib/db/queries/certifications";

export async function reviewCertificationAction(formData: FormData): Promise<void> {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const actor = await getCertificateActor(session.user.id);
  if (!actor || actor.isBanned || actor.role !== "admin") redirect("/profile");

  const result = reviewDecisionSchema.safeParse({
    certificationId: formData.get("certificationId"),
    decision: formData.get("decision"),
    rejectionReason: formData.get("rejectionReason"),
  });
  if (!result.success) redirect("/admin/certifications?error=invalid");

  const trainer = await reviewCertification(session.user.id, result.data);
  revalidatePath("/admin/certifications");
  revalidatePath("/trainer/certifications");
  revalidatePath("/trainers");
  if (trainer) revalidatePath(`/trainers/${trainer.slug}`);
  redirect("/admin/certifications?updated=1");
}
