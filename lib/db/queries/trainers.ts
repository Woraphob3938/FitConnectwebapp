import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { certifications } from "@/lib/db/schema";
import { reviews } from "@/lib/db/schema";
import { specialties } from "@/lib/db/schema";
import {
  availabilityRules,
  trainerMedia,
  trainerProfiles,
  trainerSpecialties,
} from "@/lib/db/schema";
import type { TrainerSearch } from "@/lib/validations/trainer-search";

export const PAGE_SIZE = 12;

const hasCurrentApprovedCertification = sql<boolean>`exists (
  select 1 from ${certifications}
  where ${certifications.trainerProfileId} = ${trainerProfiles.id}
    and ${certifications.status} = 'approved'
    and (${certifications.expiresOn} is null or ${certifications.expiresOn} >= CURRENT_DATE)
)`;

/** Public listing row — everything a trainer card needs. */
export interface TrainerListItem {
  id: number;
  slug: string;
  displayName: string;
  avatarUrl: string | null;
  headline: string;
  city: string;
  district: string | null;
  hourlyRate: number;
  /** Postgres NUMERIC maps to string in drizzle by default. */
  ratingAvg: string | null;
  reviewCount: number;
  verified: boolean;
  imageUrl: string | null;
  specialties: { id: number; nameTh: string }[];
}

function listConditions(params: TrainerSearch) {
  const conditions = [eq(trainerProfiles.status, "active")];

  if (params.q) {
    const pattern = `%${params.q}%`;
    const search = or(
      ilike(trainerProfiles.headline, pattern),
      ilike(trainerProfiles.bio, pattern),
      ilike(profiles.displayName, pattern),
    );
    if (search) conditions.push(search);
  }
  if (params.city) conditions.push(ilike(trainerProfiles.city, `%${params.city}%`));
  if (params.minPrice !== undefined)
    conditions.push(gte(trainerProfiles.hourlyRate, params.minPrice));
  if (params.maxPrice !== undefined)
    conditions.push(lte(trainerProfiles.hourlyRate, params.maxPrice));
  if (params.verified === "1") conditions.push(hasCurrentApprovedCertification);
  if (params.minRating !== undefined)
    conditions.push(
      sql`${trainerProfiles.ratingAvg} >= ${String(params.minRating)}`,
    );
  if (params.specialty !== undefined) {
    conditions.push(
      inArray(
        trainerProfiles.id,
        db
          .select({ id: trainerSpecialties.trainerProfileId })
          .from(trainerSpecialties)
          .where(eq(trainerSpecialties.specialtyId, params.specialty)),
      ),
    );
  }
  return and(...conditions);
}

function sortClause(sort: TrainerSearch["sort"]) {
  switch (sort) {
    case "price_asc":
      return asc(trainerProfiles.hourlyRate);
    case "price_desc":
      return desc(trainerProfiles.hourlyRate);
    case "newest":
      return desc(trainerProfiles.createdAt);
    default:
      return desc(trainerProfiles.ratingAvg);
  }
}

async function hydrateListItems(
  rows: {
    id: number;
    slug: string;
    displayName: string;
    avatarUrl: string | null;
    headline: string;
    city: string;
    district: string | null;
    hourlyRate: number;
    ratingAvg: string | null;
    reviewCount: number;
    verified: boolean;
  }[],
): Promise<TrainerListItem[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const media = await db
    .select({
      trainerProfileId: trainerMedia.trainerProfileId,
      url: trainerMedia.url,
      sortOrder: trainerMedia.sortOrder,
    })
    .from(trainerMedia)
    .where(inArray(trainerMedia.trainerProfileId, ids))
    .orderBy(asc(trainerMedia.sortOrder));
  const firstMedia = new Map<number, string>();
  for (const m of media) {
    if (!firstMedia.has(m.trainerProfileId)) {
      firstMedia.set(m.trainerProfileId, m.url);
    }
  }

  const specRows = await db
    .select({
      trainerProfileId: trainerSpecialties.trainerProfileId,
      id: specialties.id,
      nameTh: specialties.nameTh,
      sortOrder: specialties.sortOrder,
    })
    .from(trainerSpecialties)
    .innerJoin(
      specialties,
      eq(specialties.id, trainerSpecialties.specialtyId),
    )
    .where(inArray(trainerSpecialties.trainerProfileId, ids))
    .orderBy(asc(specialties.sortOrder));

  return rows.map((r) => ({
    ...r,
    imageUrl: firstMedia.get(r.id) ?? r.avatarUrl ?? null,
    specialties: specRows
      .filter((s) => s.trainerProfileId === r.id)
      .map((s) => ({ id: s.id, nameTh: s.nameTh })),
  }));
}

export async function listTrainers(params: TrainerSearch): Promise<{
  items: TrainerListItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const where = listConditions(params);
  const offset = (params.page - 1) * PAGE_SIZE;

  const rows = await db
    .select({
      id: trainerProfiles.id,
      slug: trainerProfiles.slug,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      headline: trainerProfiles.headline,
      city: trainerProfiles.city,
      district: trainerProfiles.district,
      hourlyRate: trainerProfiles.hourlyRate,
      ratingAvg: trainerProfiles.ratingAvg,
      reviewCount: trainerProfiles.reviewCount,
      verified: hasCurrentApprovedCertification,
    })
    .from(trainerProfiles)
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(where)
    .orderBy(sortClause(params.sort), desc(trainerProfiles.id))
    .limit(PAGE_SIZE)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(trainerProfiles)
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(where);

  return {
    items: await hydrateListItems(rows),
    total: count,
    page: params.page,
    totalPages: Math.max(1, Math.ceil(count / PAGE_SIZE)),
  };
}

export interface TrainerDetail {
  id: number;
  slug: string;
  profileId: string;
  displayName: string;
  avatarUrl: string | null;
  headline: string;
  bio: string;
  city: string;
  district: string | null;
  hourlyRate: number;
  yearsExperience: number | null;
  timezone: string;
  verified: boolean;
  /** Postgres NUMERIC maps to string in drizzle by default. */
  ratingAvg: string | null;
  reviewCount: number;
  media: { url: string; altText: string | null }[];
  certifications: {
    id: number;
    name: string;
    issuer: string;
    credentialNumber: string | null;
    issuedOn: string | null;
    expiresOn: string | null;
    credentialUrl: string | null;
  }[];
  specialties: { id: number; nameTh: string }[];
  weeklyHours: { weekday: number; startTime: string; endTime: string }[];
  reviews: {
    id: number;
    rating: number;
    comment: string | null;
    createdAt: Date;
    authorName: string;
    authorAvatar: string | null;
  }[];
}

export async function getTrainerBySlug(
  slug: string,
): Promise<TrainerDetail | null> {
  const [trainer] = await db
    .select({
      id: trainerProfiles.id,
      slug: trainerProfiles.slug,
      profileId: trainerProfiles.profileId,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      headline: trainerProfiles.headline,
      bio: trainerProfiles.bio,
      city: trainerProfiles.city,
      district: trainerProfiles.district,
      hourlyRate: trainerProfiles.hourlyRate,
      yearsExperience: trainerProfiles.yearsExperience,
      timezone: trainerProfiles.timezone,
      verified: hasCurrentApprovedCertification,
      ratingAvg: trainerProfiles.ratingAvg,
      reviewCount: trainerProfiles.reviewCount,
    })
    .from(trainerProfiles)
    .innerJoin(profiles, eq(profiles.id, trainerProfiles.profileId))
    .where(
      and(eq(trainerProfiles.slug, slug), eq(trainerProfiles.status, "active")),
    )
    .limit(1);

  if (!trainer) return null;

  const [mediaRows, certRows, specRows, ruleRows, reviewRows] = await Promise.all([
    db
      .select({ url: trainerMedia.url, altText: trainerMedia.altText })
      .from(trainerMedia)
      .where(eq(trainerMedia.trainerProfileId, trainer.id))
      .orderBy(asc(trainerMedia.sortOrder)),
    db
      .select({
        id: certifications.id,
        name: certifications.name,
        issuer: certifications.issuer,
        credentialNumber: certifications.credentialNumber,
        issuedOn: certifications.issuedOn,
        expiresOn: certifications.expiresOn,
        credentialUrl: certifications.credentialUrl,
      })
      .from(certifications)
      .where(
        and(
          eq(certifications.trainerProfileId, trainer.id),
          eq(certifications.status, "approved"),
          or(
            isNull(certifications.expiresOn),
            gte(certifications.expiresOn, sql`CURRENT_DATE`),
          ),
        ),
      ),
    db
      .select({
        id: specialties.id,
        nameTh: specialties.nameTh,
        sortOrder: specialties.sortOrder,
      })
      .from(trainerSpecialties)
      .innerJoin(specialties, eq(specialties.id, trainerSpecialties.specialtyId))
      .where(eq(trainerSpecialties.trainerProfileId, trainer.id))
      .orderBy(asc(specialties.sortOrder)),
    db
      .select({
        weekday: availabilityRules.weekday,
        startTime: availabilityRules.startTime,
        endTime: availabilityRules.endTime,
      })
      .from(availabilityRules)
      .where(eq(availabilityRules.trainerProfileId, trainer.id))
      .orderBy(asc(availabilityRules.weekday), asc(availabilityRules.startTime)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        authorName: profiles.displayName,
        authorAvatar: profiles.avatarUrl,
      })
      .from(reviews)
      .innerJoin(profiles, eq(profiles.id, reviews.authorId))
      .where(and(eq(reviews.trainerProfileId, trainer.id), eq(reviews.hidden, false)))
      .orderBy(desc(reviews.createdAt))
      .limit(10),
  ]);

  return {
    ...trainer,
    media: mediaRows,
    certifications: certRows.map((c) => ({
      ...c,
      issuedOn: c.issuedOn ?? null,
      expiresOn: c.expiresOn ?? null,
      credentialUrl: c.credentialUrl ?? null,
      credentialNumber: c.credentialNumber ?? null,
    })),
    specialties: specRows.map((s) => ({ id: s.id, nameTh: s.nameTh })),
    weeklyHours: ruleRows,
    reviews: reviewRows,
  };
}
