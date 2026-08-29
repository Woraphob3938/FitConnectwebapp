import { and, desc, eq, gte, isNull, or, sql } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/lib/db";
import {
  certifications,
  notifications,
  profiles,
  trainerProfiles,
} from "@/lib/db/schema";
import type {
  certificateSubmissionSchema,
  reviewDecisionSchema,
} from "@/lib/certifications";

export async function getCertificateActor(userId: string) {
  const [actor] = await db
    .select({
      role: profiles.role,
      isBanned: profiles.isBanned,
      trainerProfileId: trainerProfiles.id,
    })
    .from(profiles)
    .leftJoin(trainerProfiles, eq(trainerProfiles.profileId, profiles.id))
    .where(eq(profiles.id, userId))
    .limit(1);

  return actor ?? null;
}

export async function listTrainerCertifications(trainerProfileId: number) {
  return db
    .select({
      id: certifications.id,
      name: certifications.name,
      issuer: certifications.issuer,
      credentialNumber: certifications.credentialNumber,
      credentialUrl: certifications.credentialUrl,
      issuedOn: certifications.issuedOn,
      expiresOn: certifications.expiresOn,
      status: certifications.status,
      rejectionReason: certifications.rejectionReason,
      createdAt: certifications.createdAt,
      reviewedAt: certifications.reviewedAt,
    })
    .from(certifications)
    .where(eq(certifications.trainerProfileId, trainerProfileId))
    .orderBy(desc(certifications.createdAt));
}

export async function submitTrainerCertification(
  trainerProfileId: number,
  values: z.infer<typeof certificateSubmissionSchema>,
) {
  const [row] = await db
    .insert(certifications)
    .values({
      trainerProfileId,
      name: values.name,
      issuer: values.issuer,
      credentialNumber: values.credentialNumber ?? null,
      credentialUrl: values.credentialUrl ?? null,
      issuedOn: values.issuedOn ?? null,
      expiresOn: values.expiresOn ?? null,
    })
    .returning({ id: certifications.id });

  return row ?? null;
}

export async function listPendingCertifications() {
  return db
    .select({
      id: certifications.id,
      name: certifications.name,
      issuer: certifications.issuer,
      credentialNumber: certifications.credentialNumber,
      credentialUrl: certifications.credentialUrl,
      issuedOn: certifications.issuedOn,
      expiresOn: certifications.expiresOn,
      createdAt: certifications.createdAt,
      trainerName: profiles.displayName,
    })
    .from(certifications)
    .innerJoin(trainerProfiles, eq(trainerProfiles.id, certifications.trainerProfileId))
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(eq(certifications.status, "pending"))
    .orderBy(certifications.createdAt);
}

export async function reviewCertification(
  reviewerId: string,
  decision: z.infer<typeof reviewDecisionSchema>,
) {
  const status = decision.decision === "approve" ? "approved" : "rejected";
  const [reviewed] = await db
    .update(certifications)
    .set({
      status,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      rejectionReason: decision.decision === "reject" ? decision.rejectionReason : null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(certifications.id, decision.certificationId),
        eq(certifications.status, "pending"),
        or(
          isNull(certifications.expiresOn),
          gte(certifications.expiresOn, sql`CURRENT_DATE`),
        ),
      ),
    )
    .returning({ trainerProfileId: certifications.trainerProfileId });

  if (!reviewed) return null;

  const [trainer] = await db
    .select({ profileId: trainerProfiles.profileId, slug: trainerProfiles.slug })
    .from(trainerProfiles)
    .where(eq(trainerProfiles.id, reviewed.trainerProfileId))
    .limit(1);

  if (decision.decision === "approve") {
    await db
      .update(trainerProfiles)
      .set({ verified: true, updatedAt: new Date() })
      .where(eq(trainerProfiles.id, reviewed.trainerProfileId));
  }

  if (trainer) {
    await db.insert(notifications).values({
      profileId: trainer.profileId,
      type: "cert_decision",
      payload: {
        certificationId: decision.certificationId,
        decision: decision.decision,
        rejectionReason: decision.rejectionReason,
      },
    });
  }

  return trainer ?? null;
}
