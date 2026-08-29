import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * FitConnect database schema — implements DATABASE_ARCHITECTURE.md (Revision 2+).
 * The document is the contract; every constraint below traces to it.
 */

/** Range types have no native drizzle builder; declare the column shape. */
const tstzrange = customType<{ data: string; driverData: string }>({
  dataType() {
    return "tstzrange";
  },
});

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/* ---------------------------------- enums --------------------------------- */

export const userRole = pgEnum("user_role", ["user", "trainer", "admin"]);

export const trainerStatus = pgEnum("trainer_status", [
  "draft",
  "pending_review",
  "active",
  "suspended",
]);

export const certStatus = pgEnum("cert_status", [
  "pending",
  "approved",
  "rejected",
]);

export const bookingStatus = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "completed",
  "cancelled_by_client",
  "cancelled_by_trainer",
  "declined",
  "expired",
]);

export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "processing",
  "succeeded",
  "failed",
  "refunded",
  "partially_refunded",
]);

export const notificationType = pgEnum("notification_type", [
  "booking_received",
  "booking_confirmed",
  "booking_cancelled",
  "payment_succeeded",
  "message_received",
  "review_received",
  "cert_decision",
]);

export const activityType = pgEnum("activity_type", ["walk", "run", "cycle"]);

/* --------------------------------- tables --------------------------------- */

export const profiles = pgTable(
  "profiles",
  {
    /** Equals the Neon Auth user id — the canonical user key (text, never bigint). */
    id: text("id").primaryKey(),
    role: userRole("role").notNull().default("user"),
    displayName: text("display_name").notNull(),
    avatarUrl: text("avatar_url"),
    phone: text("phone").unique(),
    isBanned: boolean("is_banned").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "profiles_display_name_len",
      sql`char_length(${t.displayName}) BETWEEN 1 AND 100`,
    ),
    index("profiles_role_idx").on(t.role),
    index("profiles_banned_idx").on(t.isBanned).where(sql`${t.isBanned}`),
  ],
);

export const trainerProfiles = pgTable(
  "trainer_profiles",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    profileId: text("profile_id")
      .notNull()
      .unique()
      .references(() => profiles.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    headline: text("headline").notNull(),
    bio: text("bio").notNull(),
    city: text("city").notNull(),
    district: text("district"),
    hourlyRate: integer("hourly_rate").notNull(),
    yearsExperience: smallint("years_experience"),
    timezone: text("timezone").notNull().default("Asia/Bangkok"),
    status: trainerStatus("status").notNull().default("draft"),
    verified: boolean("verified").notNull().default(false),
    ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }),
    reviewCount: integer("review_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("trainer_profiles_slug_format", sql`${t.slug} ~ '^[a-z0-9-]{3,80}$'`),
    check("trainer_profiles_rate_positive", sql`${t.hourlyRate} > 0`),
    check(
      "trainer_profiles_experience_range",
      sql`${t.yearsExperience} IS NULL OR (${t.yearsExperience} >= 0 AND ${t.yearsExperience} <= 60)`,
    ),
    index("trainer_profiles_status_city_idx").on(t.status, t.city),
    index("trainer_profiles_ranked_idx").on(t.status, t.ratingAvg.desc()),
  ],
);

export const specialties = pgTable("specialties", {
  id: smallint("id").generatedAlwaysAsIdentity().primaryKey(),
  nameTh: text("name_th").notNull().unique(),
  nameEn: text("name_en").unique(),
  sortOrder: smallint("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const trainerSpecialties = pgTable(
  "trainer_specialties",
  {
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    specialtyId: smallint("specialty_id")
      .notNull()
      .references(() => specialties.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.trainerProfileId, t.specialtyId] }),
    index("trainer_specialties_specialty_idx").on(t.specialtyId),
  ],
);

export const certifications = pgTable(
  "certifications",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    issuer: text("issuer").notNull(),
    credentialNumber: text("credential_number"),
    issuedOn: date("issued_on"),
    expiresOn: date("expires_on"),
    credentialUrl: text("credential_url"),
    documentUrl: text("document_url"),
    status: certStatus("status").notNull().default("pending"),
    reviewedBy: text("reviewed_by").references(() => profiles.id, {
      onDelete: "no action",
    }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("certifications_name_len", sql`char_length(${t.name}) BETWEEN 1 AND 200`),
    check(
      "certifications_expiry_order",
      sql`${t.expiresOn} IS NULL OR ${t.issuedOn} IS NULL OR ${t.expiresOn} > ${t.issuedOn}`,
    ),
    check(
      "certifications_rejection_complete",
      sql`${t.status} <> 'rejected' OR (${t.rejectionReason} IS NOT NULL AND ${t.reviewedBy} IS NOT NULL)`,
    ),
    index("certifications_trainer_status_idx").on(t.trainerProfileId, t.status),
    index("certifications_pending_idx")
      .on(t.trainerProfileId)
      .where(sql`${t.status} = 'pending'`),
  ],
);

export const trainerMedia = pgTable(
  "trainer_media",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    kind: text("kind").notNull().default("image"),
    altText: text("alt_text"),
    sortOrder: smallint("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("trainer_media_kind", sql`${t.kind} IN ('image', 'video')`),
    uniqueIndex("trainer_media_sort_unique").on(t.trainerProfileId, t.sortOrder),
  ],
);

export const availabilityRules = pgTable(
  "availability_rules",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    /** 0 = Sunday, matches EXTRACT(DOW). */
    weekday: smallint("weekday").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    effectiveFrom: date("effective_from").notNull().default(sql`CURRENT_DATE`),
    effectiveTo: date("effective_to"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("availability_rules_weekday", sql`${t.weekday} BETWEEN 0 AND 6`),
    check("availability_rules_time_order", sql`${t.endTime} > ${t.startTime}`),
    index("availability_rules_trainer_weekday_idx").on(t.trainerProfileId, t.weekday),
  ],
);

export const availabilityExceptions = pgTable(
  "availability_exceptions",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    isAvailable: boolean("is_available").notNull(),
    startTime: time("start_time"),
    endTime: time("end_time"),
    reason: text("reason"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "availability_exceptions_partial_day",
      sql`${t.isAvailable} = false OR (${t.startTime} IS NOT NULL AND ${t.endTime} > ${t.startTime})`,
    ),
    uniqueIndex("availability_exceptions_slot_unique").on(
      t.trainerProfileId,
      t.date,
      sql`coalesce(${t.startTime}, '00:00'::time)`,
    ),
    index("availability_exceptions_trainer_date_idx").on(t.trainerProfileId, t.date),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.profileId, t.trainerProfileId] })],
);

export const bookings = pgTable(
  "bookings",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "restrict" }),
    scheduledStart: timestamp("scheduled_start", { withTimezone: true }).notNull(),
    scheduledEnd: timestamp("scheduled_end", { withTimezone: true }).notNull(),
    /**
     * GENERATED ALWAYS AS tstzrange(scheduled_start, scheduled_end) STORED.
     * Feeds the `bookings_no_overlap` exclusion constraint (raw SQL in migration).
     */
    scheduledRange: tstzrange("scheduled_range")
      .notNull()
      .generatedAlwaysAs(sql`tstzrange(scheduled_start, scheduled_end)`),
    status: bookingStatus("status").notNull().default("pending"),
    priceAmount: integer("price_amount").notNull(),
    currency: text("currency").notNull().default("THB"),
    clientNote: text("client_note"),
    trainerNote: text("trainer_note"),
    cancelledBy: text("cancelled_by").references(() => profiles.id, {
      onDelete: "set null",
    }),
    cancellationReason: text("cancellation_reason"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("bookings_time_order", sql`${t.scheduledEnd} > ${t.scheduledStart}`),
    check("bookings_price_positive", sql`${t.priceAmount} > 0`),
    index("bookings_trainer_schedule_idx").on(t.trainerProfileId, t.scheduledStart.desc()),
    index("bookings_client_idx").on(t.clientId, t.createdAt.desc()),
    index("bookings_pending_idx")
      .on(t.trainerProfileId)
      .where(sql`${t.status} = 'pending'`),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    bookingId: bigint("booking_id", { mode: "number" })
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),
    provider: text("provider").notNull(),
    providerRef: text("provider_ref").unique(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull().default("THB"),
    status: paymentStatus("status").notNull().default("pending"),
    failureReason: text("failure_reason"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
    rawPayload: jsonb("raw_payload"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("payments_amount_positive", sql`${t.amount} > 0`),
    uniqueIndex("payments_active_attempt_unique")
      .on(t.bookingId)
      .where(sql`${t.status} IN ('pending', 'processing')`),
    index("payments_booking_idx").on(t.bookingId),
  ],
);

export const conversations = pgTable(
  "conversations",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    bookingId: bigint("booking_id", { mode: "number" }).references(() => bookings.id, {
      onDelete: "set null",
    }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    /** Canonical ordered member ids: pairKeyA < pairKeyB — makes (A,B) and (B,A) the same thread. */
    pairKeyA: text("pair_key_a").notNull(),
    pairKeyB: text("pair_key_b").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("conversations_pair_order", sql`${t.pairKeyA} < ${t.pairKeyB}`),
    uniqueIndex("conversations_pair_unique").on(t.pairKeyA, t.pairKeyB),
  ],
);

export const conversationMembers = pgTable(
  "conversation_members",
  {
    conversationId: bigint("conversation_id", { mode: "number" })
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    roleInConversation: text("role_in_conversation").notNull().default("member"),
    lastReadAt: timestamp("last_read_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.conversationId, t.profileId] }),
    index("conversation_members_inbox_idx").on(t.profileId, t.lastReadAt),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    conversationId: bigint("conversation_id", { mode: "number" })
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "messages_body_len",
      sql`char_length(${t.body}) BETWEEN 1 AND 4000`,
    ),
    index("messages_conversation_created_idx").on(t.conversationId, t.createdAt.desc()),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    bookingId: bigint("booking_id", { mode: "number" })
      .notNull()
      .unique()
      .references(() => bookings.id, { onDelete: "restrict" }),
    authorId: text("author_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" })
      .notNull()
      .references(() => trainerProfiles.id, { onDelete: "restrict" }),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    hidden: boolean("hidden").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("reviews_rating_range", sql`${t.rating} BETWEEN 1 AND 5`),
    check("reviews_comment_len", sql`char_length(${t.comment}) <= 2000`),
    index("reviews_trainer_created_idx").on(t.trainerProfileId, t.createdAt.desc()),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    type: notificationType("type").notNull(),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index("notifications_feed_idx").on(t.profileId, t.createdAt.desc()),
    index("notifications_unread_idx")
      .on(t.profileId)
      .where(sql`${t.readAt} IS NULL`),
  ],
);

/**
 * GPS-tracked activities (Strava-style route recording).
 * - `route` is the only schemaless payload: [[lng, lat, t, accuracy?], …]
 *   JSONB per architecture §1.7. Everything else is exact, queryable fact.
 * - distance/duration are server-recomputed from the route + timestamps on
 *   save (same trust model as bookings.price_amount) — never client-writable.
 * - avg speed / pace are derived at read time, never stored (§1.2).
 * - Routes are private: readable/writable only by the owning profile (§13).
 */
export const activities = pgTable(
  "activities",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    /**
     * Optional link to the trainer this session was done with. Null = solo
     * activity. Trainers may list activities pointing at their own profile
     * only — the FK is the visibility boundary (architecture §13).
     */
    trainerProfileId: bigint("trainer_profile_id", { mode: "number" }).references(
      () => trainerProfiles.id,
      { onDelete: "set null" },
    ),
    type: activityType("type").notNull(),
    title: text("title"),
    note: text("note"),
    /** Ordered [[lng, lat, epochMs], …] — GeoJSON point order, sparse by design. */
    route: jsonb("route").notNull(),
    /** Meters, integer — recomputed server-side via Haversine from `route`. */
    distanceM: integer("distance_m").notNull(),
    /** Seconds, integer — elapsed recording time, recomputed server-side. */
    durationS: integer("duration_s").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    endedAt: timestamp("ended_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("activities_time_order", sql`${t.endedAt} > ${t.startedAt}`),
    check("activities_distance_nonnegative", sql`${t.distanceM} >= 0`),
    check("activities_duration_nonnegative", sql`${t.durationS} >= 0`),
    check("activities_title_len", sql`${t.title} IS NULL OR char_length(${t.title}) BETWEEN 1 AND 120`),
    check("activities_note_len", sql`${t.note} IS NULL OR char_length(${t.note}) <= 2000`),
    check(
      "activities_route_shape",
      sql`jsonb_typeof(${t.route}) = 'array' AND jsonb_array_length(${t.route}) BETWEEN 2 AND 20000`,
    ),
    index("activities_profile_started_idx").on(t.profileId, t.startedAt.desc()),
    index("activities_trainer_started_idx")
      .on(t.trainerProfileId, t.startedAt.desc()),
  ],
);


