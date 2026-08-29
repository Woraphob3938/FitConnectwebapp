"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import {
  getTrainerProfileForUser,
  setTrainerBookingStatus,
} from "@/lib/db/queries/bookings";
import { getOrCreateConversation } from "@/lib/db/queries/bookings";

export async function decideBookingAction(formData: FormData): Promise<void> {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth/sign-in");

  const bookingId = Number(formData.get("bookingId"));
  const decision = formData.get("decision");
  if (!Number.isInteger(bookingId) || bookingId <= 0) return;

  const trainer = await getTrainerProfileForUser(session.user.id);
  if (!trainer || trainer.role !== "trainer") return;

  if (decision === "confirm") {
    const row = await setTrainerBookingStatus(bookingId, trainer.id, "confirmed");
    if (row && formData.get("clientId")) {
      // Ensure the thread exists so the client lands somewhere to chat.
      await getOrCreateConversation(session.user.id, String(formData.get("clientId")), bookingId);
    }
  } else if (decision === "decline") {
    await setTrainerBookingStatus(bookingId, trainer.id, "declined");
  } else if (decision === "complete") {
    await setTrainerBookingStatus(bookingId, trainer.id, "completed");
  }

  revalidatePath("/trainer");
}
