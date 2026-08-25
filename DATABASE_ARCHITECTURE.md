# FitConnect — DATABASE_ARCHITECTURE.md

> Status: **schema implemented** (Drizzle ORM 0.45 / drizzle-kit generate;
> initial migration applied to the `dev` branch and production, verified by
> scripts/verify-schema.mjs + scripts/test-overlap.mjs). This document remains
> the architecture contract for all future migrations.
> Revision 2 incorporates the independent architecture review (DeepSeek Harness
> + Ox Alpha) and developer directives that resolved its critical findings
> (§21); Revision 3 adds implementation decisions D15–D16 (§21).

## 1. Architecture Principles

1. **PostgreSQL relational integrity first.** Foreign keys, unique constraints,
   CHECK constraints, and NOT NULL everywhere the product allows it. The
   database is the source of truth — never TypeScript types.
2. **One owner per fact.** Each fact has exactly one owning table. Derived data
   is computed by query, not stored duplicated; denormalization only later,
   only if measured as needed. The single sanctioned exceptions are listed and
   justified inline (§5.2 rating columns, §5.11 `last_message_at`).
3. **Identity is delegated.** Authentication identities live in Neon Auth's
   `neon_auth` schema (Managed Better Auth, same database, branches with the DB).
   Application data never duplicates credentials, emails-as-login, sessions,
   passwords, or authentication secrets. Neon Auth remains the sole
   identity/session owner.
4. **Canonical user identifier type.** The canonical authenticated-user key is
   `profiles.id = text` (the Neon Auth user id). **Every** application column
   referencing an authenticated user uses `text` — never `bigint`. A full
   type audit was performed for Revision 2 (§22); no such column may drift.
5. **Server-side authorization boundaries.** Roles are stored server-side and
   checked in server code on every operation. The client can never grant a role
   or mutate another user's rows. RLS is an optional hardening layer (§13).
6. **No premature engineering.** Only tables the documented journey needs
   (`.clinerules` §06 explicitly forbids speculative tables). Deferred ideas go
   to §20, not the schema.
7. **Client-agnostic storage.** Mobile-first usage shapes *what* is queried
   fast (cards, search), not *how* data is modeled. JSONB only for genuinely
   schemaless payloads (notification bodies, provider webhook snapshots).
8. **Money is exact.** Amounts are integers in minor units (**satang**, THB),
   never floats. Currency is stored per financial row. THB is the initial
   product currency — **DECIDED (§21-D2)**, consistent with the Thai-first
   product identity in `PRODUCT.md`. Multi-currency is out of scope until a
   requirement exists.
9. **Branch-aware workflow.** Migrations run against `DATABASE_URL_UNPOOLED`;
   app traffic uses pooled `DATABASE_URL`. Dev/preview branches get isolated
   data *and* auth automatically (Neon property).

## 2. Entity Overview

| Domain | Tables |
| --- | --- |
| Identity / profile | `profiles` |
| Trainer presence | `trainer_profiles`, `specialties`, `trainer_specialties`, `trainer_media`, `certifications` |
| Availability | `availability_rules`, `availability_exceptions` |
| Discovery UX | `favorites` |
| Conversations | `conversations`, `conversation_members`, `messages` |
| Transactions | `bookings`, `payments` |
| Trust | `reviews` |
| System | `notifications` |

Deliberately **absent** at this stage: `booking_items` (one booking = one
trainer session for v1 — see §5.9 and §21-D3), any session/token table (owned
by Neon Auth), audit/log tables, coupon/pricing-promo tables, multi-language
content tables, and any moderation/reports entity (explicitly an open product
decision — see §16 #13 and §20).

## 3. Entity Relationships

```
neon_auth.user (managed) ──1:1── profiles          [id: text]
profiles 1:1 trainer_profiles (role = 'trainer')   [profile_id: text]
trainer_profiles 1:N certifications
trainer_profiles 1:N trainer_media
trainer_profiles N:M specialties        (via trainer_specialties)
trainer_profiles 1:N availability_rules
trainer_profiles 1:N availability_exceptions
profiles      1:N conversations         (as client side)
trainer_profiles 1:N conversations     (as trainer side)  → unique canonical pair
conversations 1:N conversation_members (2 rows per conversation)
conversations 1:N messages             (sender ∈ members)
profiles 1:N bookings                  (client)
trainer_profiles 1:N bookings          (trainer)
bookings 1:N payments                  (≤1 non-terminal attempt at a time)
bookings 1:1 reviews                   (unique booking_id)
profiles 1:N notifications
profiles N:M trainer_profiles          (via favorites)
reviews/certifications verification actions performed by ADMIN profiles
```

Every FK below references `profiles.id` (`text`) — never the raw `neon_auth`
user — so application integrity stays inside our own schema. All such columns
are `text`; see the type audit in §22.

## 4. Conventions (apply to every table)

- **Primary key:** `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
  (except `profiles`, whose PK is the Neon Auth id — see §5). Identity ints keep
  joins cheap and URLs clean without exposing UUID bulk.
- **Timestamps:** `created_at timestamptz NOT NULL DEFAULT now()`;
  `updated_at timestamptz NOT NULL DEFAULT now()` maintained by one shared
  trigger function `set_updated_at()` on mutable tables. Immutable event-like
  tables (`messages`, `payments`) may omit `updated_at`.
- **Booleans/enums:** Postgres native ENUM types (§9) for closed value sets;
  plain `text` only for open sets (provider names).
- **Nullable policy:** every column below marked **required** is NOT NULL.
  Nullable columns are called out explicitly with the reason.
- **Delete behavior defaults:** ownership cascades (child dies with parent),
  financial/legal records RESTRICT (they must never vanish via cascade).
  Details per table in §12.

## 5. Table Specifications

### 5.1 `profiles` — application user

- **Why:** one row per authenticated person; owns app-level identity facts
  (role, display name) that Neon Auth deliberately does not.
- **Source of truth:** role + profile display data. *Login credentials, email
  verification, sessions* are owned by Neon Auth — never duplicated here.
- **Relation:** referenced by every other user-scoped table.
- **Columns:**
  - `id text PRIMARY KEY` — equals the Neon Auth user id. No cross-schema FK:
    `neon_auth` tables are platform-managed and may change shape; coupling our
    schema to them would make restores/migrations fragile. The server always
    resolves the caller's id from a verified session, so the id is trustworthy
    without an FK.
  - `role user_role NOT NULL DEFAULT 'user'` — **server-only writes**
  - `display_name text NOT NULL CHECK (length between 1 and 100)`
  - `avatar_url text NULL`, `phone text NULL UNIQUE`
  - `is_banned boolean NOT NULL DEFAULT false`
  - `created_at`, `updated_at`
- **Indexes:** PK; index on `role`; partial index on `is_banned WHERE is_banned`.
- **Note:** email lives in Neon Auth. Admin search-by-email can query
  `neon_auth.user` read-only later — not duplicated now.
- **Role model (v1):** exactly **one primary role per account** (`user`,
  `trainer`, or `admin`). No multi-role membership table exists or is planned;
  if a future requirement lets trainers book as clients, that is a new product
  decision, not a silent extension. Registration always creates `'user'`;
  `'trainer'` is granted server-side during trainer onboarding (§13);
  `'admin'` is granted only by admin flows.

### 5.2 `trainer_profiles` — public trainer listing

- **Why:** the marketplace "product page" of a trainer; separate from
  `profiles` because it has its own lifecycle (draft → review → live) and only
  role-`trainer` users ever get one.
- **Source of truth:** professional description, pricing, location, status.
- **Relation:** 1:1 with `profiles`; parent of certifications, media,
  specialty links, availability, bookings, reviews, favorites.
- **Columns:**
  - `id bigint identity PK`
  - `profile_id text NOT NULL UNIQUE REFERENCES profiles(id)` — the 1:1 anchor;
    **type matches `profiles.id`** (Revision 2 fix)
  - `slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]([a-z0-9-]{1,78}[a-z0-9])?$' AND char_length(slug) BETWEEN 3 AND 80)`
    — stable public URL; no leading/trailing hyphens
  - `headline text NOT NULL`, `bio text NOT NULL`
  - `city text NOT NULL`, `district text NULL` — Thai locality search
  - `hourly_rate integer NOT NULL CHECK (hourly_rate > 0)` — minor units
    (satang), denominated in **THB** (§21-D2). Rate currency is implicit-THB
    for v1; transaction rows carry their own explicit `currency`.
  - `years_experience smallint NULL CHECK (0..60)`
  - `timezone text NOT NULL DEFAULT 'Asia/Bangkok'` — IANA tz interpreting availability rules
  - `status trainer_status NOT NULL DEFAULT 'draft'`
  - `verified boolean NOT NULL DEFAULT false` — set ONLY by admin action
  - `rating_avg numeric(3,2) NULL`, `review_count integer NOT NULL DEFAULT 0`
  - `created_at`, `updated_at`
- **Rating columns trade-off:** §1 forbids duplicated truth; these two are a
  controlled exception maintained transactionally by review writes (§17).
  Rationale: rating-sorted discovery is the hottest query path; values are
  derived, never client-writable, and recomputable from `reviews`
  (self-healing recompute job possible).
- **Constraints/Indexes:** unique `profile_id`, unique `slug`;
  index `(status, city)`; index `(status, rating_avg DESC)` for ranked feeds;
  trigram/GIN text-search indexes deferred until search ships (§20).

### 5.3 `specialties` — taxonomy catalog

- **Why:** filterable trainer categories (weight training, yoga, …).
- **Source of truth:** canonical specialty labels (Thai + optional English).
- **OPEN PRODUCT DECISION #7** governs who curates it.
- **Columns:** `id smallint identity PK`, `name_th text NOT NULL UNIQUE`,
  `name_en text NULL UNIQUE`, `sort_order smallint NOT NULL DEFAULT 0`,
  `is_active boolean NOT NULL DEFAULT true`.

### 5.4 `trainer_specialties` — M:N join

- **Why:** a trainer offers several specialties; each attracts many trainers.
- **Source of truth:** the association itself.
- **Columns:** `trainer_profile_id bigint FK → trainer_profiles ON DELETE CASCADE`,
  `specialty_id smallint FK → specialties ON DELETE RESTRICT` (retire labels by
  deactivation, not deletion — deletion must not silently unlist trainers),
  `PRIMARY KEY (trainer_profile_id, specialty_id)`.
- **Index:** PK covers trainer→specialty; add `(specialty_id)` for the filter direction.

### 5.5 `certifications` — credentials & verification

- **Why:** FitConnect's core trust differentiator: each claimed credential,
  its evidence, and its review lifecycle.
- **Source of truth:** certification claims + admin verification outcome.
- **Columns:**
  - `id bigint identity PK`
  - `trainer_profile_id bigint NOT NULL REFERENCES trainer_profiles ON DELETE CASCADE`
  - `name text NOT NULL CHECK (1..200)`, `issuer text NOT NULL`
  - `issued_on date NULL`, `expires_on date NULL CHECK (expires_on > issued_on)`
  - `credential_url text NULL` — public evidence link
  - `document_url text NULL` — private evidence upload (storage backend chosen
    at feature time; Neon Object Storage is a candidate but is a separate
    deferred decision)
  - `status cert_status NOT NULL DEFAULT 'pending'`
  - `reviewed_by text NULL REFERENCES profiles(id) ON DELETE NO ACTION` — the
    admin who decided; **type matches `profiles.id`** (Revision 2 fix);
    ON DELETE behavior declared explicitly (NO ACTION = admin rows are never
    hard-deleted in v1)
  - `reviewed_at timestamptz NULL`, `rejection_reason text NULL`
- **Constraint:** `(status <> 'rejected') OR (rejection_reason IS NOT NULL AND reviewed_by IS NOT NULL)`
- **Indexes:** `(trainer_profile_id, status)`; partial index on
  `status = 'pending'` for the admin review queue.
- **Immutability:** decisions are immutable audit facts. An approval is never
  edited into a rejection or vice versa; corrections happen by **resubmitting a
  new certification row** and re-reviewing. No UPDATE path touches
  `status`/`reviewed_by`/`rejection_reason` after a decision exists.
- **`trainer_profiles.verified` rule:** set manually by admins; whether it
  auto-derives from approved certs is **OPEN PRODUCT DECISION #8**.

### 5.6 `trainer_media` — gallery

- **Why:** gallery images that build trust (gym, training shots).
- **Source of truth:** trainer-curated media list and ordering.
- **Columns:** `id bigint identity PK`,
  `trainer_profile_id bigint FK ON DELETE CASCADE`, `url text NOT NULL`,
  `kind media_kind NOT NULL DEFAULT 'image'`,
  `alt_text text NULL` (accessibility), `sort_order smallint NOT NULL DEFAULT 0`.
- **Constraints/Indexes:** UNIQUE `(trainer_profile_id, sort_order)`;
  index `(trainer_profile_id, sort_order)` covers gallery reads.

### 5.7 `availability_rules` — recurring weekly template

- **Why:** trainers think weekly ("Mon–Fri 17:00–21:00"). Storing concrete
  per-date slots would explode rows and drift from intent.
- **Source of truth:** the repeating weekly offer.
- **Columns:** `id bigint identity PK`,
  `trainer_profile_id bigint FK ON DELETE CASCADE`,
  `weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6)` (0=Sunday, matches `EXTRACT(DOW)`),
  `start_time time NOT NULL`, `end_time time NOT NULL CHECK (end_time > start_time)`,
  `effective_from date NOT NULL DEFAULT CURRENT_DATE`, `effective_to date NULL`.
- **Indexes:** `(trainer_profile_id, weekday)`.
- **Semantics:** rules are *templates*. Bookable instants are computed at query
  time as: rules ∖ exceptions ∖ already-booked ranges. No slot rows exist.

### 5.8 `availability_exceptions` — date-specific overrides

- **Why:** holidays, leave, one-off extra hours.
- **Source of truth:** deviations from the template for specific dates.
- **Columns:** `id bigint identity PK`,
  `trainer_profile_id bigint FK ON DELETE CASCADE`, `date date NOT NULL`,
  `is_available boolean NOT NULL` (false = block whole day),
  `start_time time NULL`, `end_time time NULL` (partial-day override),
  `reason text NULL`.
- **Constraints:** `(is_available = false) OR (start_time IS NOT NULL AND end_time > start_time)`;
  unique expression `(trainer_profile_id, date, COALESCE(start_time, '00:00'))`.
- **Index:** `(trainer_profile_id, date)`.

### 5.9 `bookings` — session reservations

- **Why:** the transactional heart of the product; one row per client↔trainer
  session with its schedule and lifecycle.
- **Scope (v1):** one booking represents **exactly one trainer service/session**
  with a single price snapshot. `booking_items` is deliberately absent — see
  §21-D3 for the deferral rationale and the trigger condition that would
  justify introducing it.
- **Source of truth:** booking existence, schedule, status, price snapshot.
- **Relation:** client (`profiles`), trainer (`trainer_profiles`); parent of
  `payments` (1:N) and `reviews` (1:1).
- **Columns:**
  - `id bigint identity PK`
  - `client_id text NOT NULL REFERENCES profiles(id)` (RESTRICT)
  - `trainer_profile_id bigint NOT NULL REFERENCES trainer_profiles(id)` (RESTRICT)
  - `scheduled_start timestamptz NOT NULL`, `scheduled_end timestamptz NOT NULL CHECK (end > start)`
  - `scheduled_range tstzrange NOT NULL` — generated column
    `tstzrange(scheduled_start, scheduled_end)`, feeds the anti-overlap constraint
  - `status booking_status NOT NULL DEFAULT 'pending'` — lifecycle in §14
  - `price_amount integer NOT NULL CHECK (> 0)` — **server-computed snapshot**
    of trainer rate × duration at booking time; integer satang math with the
    rounding mode fixed once in server code (never client-derived, never
    recomputed client-side); `.clinerules` §42
  - `currency text NOT NULL DEFAULT 'THB'` — **DECIDED initial currency** (§21-D2)
  - `client_note text NULL`, `trainer_note text NULL`
  - `cancelled_by text NULL REFERENCES profiles(id) ON DELETE SET NULL` — actor
    reference; SET NULL so an erased account's id reference dissolves without
    touching the booking record; `cancellation_reason` is retained
  - `cancellation_reason text NULL`
  - `created_at`, `updated_at`
- **Integrity centerpiece — no double booking:**
  `EXCLUDE USING gist (trainer_profile_id WITH =, scheduled_range WITH &&)
  WHERE (status IN ('pending','confirmed'))` — enforced by the database even
  under concurrent requests; application-level checks are UX only. See §19.
- **Indexes:** `(trainer_profile_id, scheduled_start DESC)` trainer calendar;
  `(client_id, created_at DESC)` "my bookings"; partial on `status = 'pending'`.
- **Authorization invariants:** readable/writable only by the booking's client,
  trainer, or admin; transitions validated server-side (§14).

### 5.10 `payments` — money movement records

- **Why:** financial ledger; bookings say *what was bought*, payments say *what
  happened with money*.
- **Source of truth:** payment attempts/outcomes. Corrected by state
  transitions, never silent edits.
- **Provider abstraction:** no provider is selected
  (**OPEN PRODUCT DECISION #5**, classified C). The schema stays
  provider-generic: `provider text` names whichever gateway ships;
  creation/success/failure/refund flows and webhook handling must work against
  this schema regardless of vendor.
- **Columns:**
  - `id bigint identity PK`
  - `booking_id bigint NOT NULL REFERENCES bookings ON DELETE RESTRICT` — financial rows never cascade away
  - `provider text NOT NULL` (OPEN PRODUCT DECISION #5)
  - `provider_ref text NULL UNIQUE` — provider transaction id; UNIQUE enables idempotent webhook processing
  - `amount integer NOT NULL CHECK (> 0)`, `currency text NOT NULL DEFAULT 'THB'`
  - `status payment_status NOT NULL DEFAULT 'pending'`
  - `failure_reason text NULL`, `paid_at timestamptz NULL`, `refunded_at timestamptz NULL`
  - `raw_payload jsonb NULL` — last webhook snapshot for dispute forensics
  - `created_at`, `updated_at`
- **Partial unique constraint:** one non-terminal attempt per booking:
  UNIQUE `(booking_id) WHERE status IN ('pending','processing')`.
- **Index:** general `(booking_id)` for historical attempts per booking
  (the booking-detail view); Postgres does not auto-index FK columns.
- **Invariants:** amounts verified server-side against provider data; webhooks
  signature-verified before writes (a replayed/duplicate webhook is absorbed
  idempotently via `provider_ref`); a success flips `bookings.status` to
  `'confirmed'` in the same DB transaction (§14–15).

### 5.11 `conversations` + `conversation_members` + `messages`

- **Why:** pre-booking Q&A and post-booking coordination. Member-based
  modeling (matching the `.clinerules` entity list) keeps group/support
  conversations possible later without migration pain.
- **Source of truth:** membership and read markers; message content.
- **`conversations`:** `id bigint identity PK`,
  `booking_id bigint NULL UNIQUE REFERENCES bookings ON DELETE SET NULL`
  (defensive: under the v1 policy bookings are never hard-deleted (§12), so
  this SET NULL path is currently unreachable — it exists so that a future
  policy change can delete bookings without destroying chat history),
  `last_message_at timestamptz NULL` — denormalized inbox sort key, updated in
  the same transaction as each message insert,
  `pair_key_a text NOT NULL CHECK (pair_key_a < pair_key_b)`,
  `pair_key_b text NOT NULL` — **canonically ordered member ids**: the server
  sorts the two profile ids lexicographically before insert, and the CHECK
  makes the mirrored ordering invalid at the DB level, so `(A,B)` and `(B,A)`
  cannot become two conversations. Together with
  `UNIQUE (pair_key_a, pair_key_b)` this enforces exactly one direct thread per
  client↔trainer pair. (Both columns share the database's default collation,
  keeping the `<` comparison deterministic.)
  `created_at`.
- **`conversation_members`:** `conversation_id bigint FK CASCADE`,
  `profile_id text FK → profiles ON DELETE CASCADE`,
  `last_read_at timestamptz NOT NULL DEFAULT now()` (unread counts),
  PK `(conversation_id, profile_id)`; index `(profile_id, last_read_at)` for
  the inbox. (A `role_in_conversation` column existed in Revision 1 and was
  removed: with exactly two members in v1 it carried no information. Revisit
  only when group/support chat becomes real — OPEN PRODUCT DECISION #6.)
- **`messages`:** `id bigint identity PK`, `conversation_id bigint FK CASCADE`,
  `sender_id text FK → profiles ON DELETE RESTRICT` (membership checked
  server-side; RESTRICT because the append-only log must not lose authorship —
  consistent with §23, which anonymizes rather than deletes profiles),
  `body text NOT NULL CHECK (length 1..4000)`, `created_at`.
  Index `(conversation_id, created_at DESC)` — the chat pagination path.
  No edits/deletes in v1; chat is an honest append log.
- Chat scope: **OPEN PRODUCT DECISION #6**.

### 5.12 `reviews` — post-session trust signals

- **Why:** the reputation engine; anchored to real paid sessions to prevent
  drive-by fake reviews (`.clinerules` §50).
- **Eligibility (v1):** exactly **one review per completed booking**. A review
  row may be created only when the booking's status is `'completed'` and the
  author is the booking's client; both facts are verified server-side from the
  booking row, never from request input.
- **Source of truth:** review rating + content.
- **Columns:**
  - `id bigint identity PK`
  - `booking_id bigint NOT NULL UNIQUE REFERENCES bookings ON DELETE RESTRICT`
    (1:1 — exactly one review per completed booking)
  - `author_id text NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT`
    (server-enforced to equal the booking's client)
  - `trainer_profile_id bigint NOT NULL REFERENCES trainer_profiles ON DELETE RESTRICT` — routing
    copy written from the booking row in the same transaction; never client input
  - `rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5)`
  - `comment text NULL CHECK (length <= 2000)`
  - `hidden boolean NOT NULL DEFAULT false` (admin moderation soft-flag)
  - `created_at`, `updated_at`
- **Aggregate maintenance (consistency contract):** every insert and every
  `hidden` flip updates `trainer_profiles.rating_avg` / `review_count` **in the
  same transaction** as the triggering write. Aggregates are derived data:
  a scheduled recompute job can rebuild them from `reviews` at any time, which
  is also the drift-recovery path.
- **Indexes:** UNIQUE `booking_id` (above); `(trainer_profile_id, created_at DESC)`
  — the trainer-profile reviews query path; without it the profile page's
  review list degrades to a sequential scan.
- Edit-window rules beyond "one per completed booking":
  **OPEN PRODUCT DECISION #9**.

### 5.13 `favorites` — saved trainers

- **Why:** documented `.clinerules` entity; cheap personalization.
- **Columns:** `profile_id text FK → profiles ON DELETE CASCADE`,
  `trainer_profile_id bigint FK → trainer_profiles ON DELETE CASCADE`,
  `created_at`, PK `(profile_id, trainer_profile_id)`.

### 5.14 `notifications` — user notifications

- **Why:** in-app notification feed for booking/chat/system events.
- **Source of truth:** which events a user has been shown and read.
- **Columns:** `id bigint identity PK`,
  `profile_id text NOT NULL FK → profiles ON DELETE CASCADE`,
  `type notification_type NOT NULL`,
  `payload jsonb NOT NULL DEFAULT '{}'` — event-specific ids/names; display
  strings rendered at read time, never stored,
  `read_at timestamptz NULL`, `created_at`.
- **Indexes:** `(profile_id, created_at DESC)` feed; partial unread index
  `(profile_id) WHERE read_at IS NULL`.
- Delivery channels (email/push): **OPEN PRODUCT DECISION #10**; v1 = in-app only.

## 6. Primary Keys

- `profiles.id` = `text` (Neon Auth user id) — the only natural-key PK, and the
  canonical authenticated-user identifier for the entire schema.
- All other tables: `id bigint GENERATED ALWAYS AS IDENTITY`.
- Join tables use composite PKs (`trainer_specialties`, `conversation_members`,
  `favorites`) — no surrogate id needed.

## 7. Foreign Keys

Every relationship is a real FK with matching column types (audit in §22).
Summary of non-default behaviors:

| FK | Type | ON DELETE | Rationale |
| --- | --- | --- | --- |
| `trainer_profiles.profile_id → profiles.id` | text | RESTRICT | trainer listing must not orphan silently |
| `certifications/trainer_media/trainer_specialties/availability_*.trainer_profile_id` | bigint | CASCADE | owned content dies with the listing |
| `bookings.client_id → profiles.id` | text | RESTRICT | transactional history is never cascade-deleted |
| `bookings.trainer_profile_id` | bigint | RESTRICT | transactional history is never cascade-deleted |
| `bookings.cancelled_by → profiles.id` | text | SET NULL | actor ref may dissolve on erasure; reason text retained |
| `payments.booking_id` | bigint | RESTRICT | financial records are permanent |
| `reviews.booking_id` | bigint | RESTRICT | reputation must outlive any cleanup |
| `reviews.author_id → profiles.id` | text | RESTRICT | reviews keep authorship; erasure anonymizes (§23), never nulls |
| `reviews.trainer_profile_id` | bigint | RESTRICT | reputation anchors survive listing changes |
| `conversations.booking_id` | bigint | SET NULL | defensive only under v1 policy (see §5.11) |
| `messages.conversation_id` | bigint | CASCADE | content without a thread is meaningless |
| `messages.sender_id → profiles.id` | text | RESTRICT | append-only log keeps authorship; erasure anonymizes |
| `favorites.*` | text/bigint | CASCADE | personalization dies with either side |
| `notifications.profile_id` | text | CASCADE | personal data dies with the user |
| `specialties` referenced by `trainer_specialties.specialty_id` | smallint | RESTRICT | retire via `is_active=false`, don't delete |

User deletion path: banning (`profiles.is_banned`) is the v1 mechanism. True
PDPA-grade erasure is a documented strategy, not yet a flow — §23.

## 8. Unique Constraints (beyond PKs)

- `profiles.phone` (where not null)
- `trainer_profiles.slug`, `trainer_profiles.profile_id`
- `specialties.name_th`, `specialties.name_en`
- `bookings`: exclusion constraint (see §5.9/§19) — overlap-uniqueness
- `payments.provider_ref`; partial UNIQUE `(booking_id)` for active attempts
- `reviews.booking_id` (1 review per booking)
- `conversations.pair_key_a + pair_key_b` (one thread per canonical pair,
  backed by the `pair_key_a < pair_key_b` CHECK — §5.11)
- `trainer_media (trainer_profile_id, sort_order)`

## 9. Enums

| Type | Values |
| --- | --- |
| `user_role` | `'user' \| 'trainer' \| 'admin'` |
| `trainer_status` | `'draft' \| 'pending_review' \| 'active' \| 'suspended'` |
| `cert_status` | `'pending' \| 'approved' \| 'rejected'` |
| `booking_status` | `'pending' \| 'confirmed' \| 'completed' \| 'cancelled_by_client' \| 'cancelled_by_trainer' \| 'declined' \| 'expired'` |
| `payment_status` | `'pending' \| 'processing' \| 'succeeded' \| 'failed' \| 'refunded' \| 'partially_refunded'` |
| `media_kind` | `'image' \| 'video'` |
| `notification_type` | `'booking_received' \| 'booking_confirmed' \| 'booking_cancelled' \| 'payment_succeeded' \| 'message_received' \| 'review_received' \| 'cert_decision'` |

ENUMs chosen because value sets are product-controlled and stable; adding a
value is a cheap `ALTER TYPE … ADD VALUE`. These are therefore **closed** sets:
extending `notification_type` (or any other enum) is a deliberate migration
step, not an ad-hoc runtime string. If a set churns often, migrate to lookup
tables later.

## 10. Required vs Nullable (policy)

- **Required:** everything that defines identity of a row or participates in
  integrity (FKs, statuses, amounts, schedule bounds).
- **Nullable only when the domain allows absence:** contact enrichment
  (`avatar_url`, `phone`), optional bio facts (`years_experience`,
  `district`), cert dates/evidence, notes, read markers' semantic NULLs
  (`read_at` = unread), webhook payloads before first callback.
- No column is nullable "just in case".

## 11. Timestamp Strategy

- All instants: `timestamptz` (UTC storage, client-side rendering per user tz).
- `created_at DEFAULT now()` everywhere.
- `updated_at` on mutable tables via one shared trigger `set_updated_at()`;
  omitted on append-only tables (`messages`; `payments` keeps it for ledger corrections).
- Business dates that mean calendar days (cert validity, availability exceptions)
  use `date`, not timestamps.

## 12. Delete / Update Behavior

Principles: ownership cascades; history restricts; moderation softens.

- **Hard `DELETE` of `profiles` rows is not part of v1.** Banning +
  anonymization (§23) are the mechanisms. The CASCADEs from `profiles`
  (members, favorites, notifications) exist as defense-in-depth for child-table
  hygiene; they are not a v1 code path.
- Hard DELETE is rare elsewhere too: trainers deactivate listings
  (`status='suspended'`); reviews/messages hide rather than vanish;
  payments/reviews can't be deleted at all. **Scope of these guarantees:** they
  are application-layer **policy** enforced by server-side transition guards —
  not database physics; a privileged raw SQL `UPDATE`/`DELETE` would succeed.
  Optional trigger-based hardening (blocking illegal transitions at the DB)
  is parked with `admin_audit_log` in §20.
- Updates go through server-side transition guards (state machines §14–15);
  no unrestricted UPDATE reaches these tables from request handlers.
- `ON UPDATE` behavior: default (NO ACTION); identity ids are immutable anyway.

## 13. Authorization Considerations

- **Role storage:** `profiles.role` (single primary role per account, §5.1),
  written exclusively by admin/onboarding flows; registration always creates
  `'user'`. Nothing about roles is derivable from client input; a role value
  sent by a client is ignored everywhere, always.
- **Enforcement layer:** authorization lives entirely in server-side
  application code. Every query filters by the verified session's profile id
  (e.g., bookings by participant, conversations by membership). Admin paths
  check `role='admin'` server-side. UI visibility is never the security
  boundary ("hidden buttons do not equal security", `.clinerules` §10).
  Concretely: each server action/route handler resolves the caller from the
  Neon Auth session, loads `profiles.role`, and applies role + ownership
  checks **before** any query runs; Zod schemas validate input shape but never
  convey privilege.
- **Trainer onboarding flow (minimal, v1):**
  1. A `user` completes trainer onboarding (server action).
  2. Server grants `role='trainer'` and creates a `trainer_profiles` row with
     `status='draft'` — one transaction.
  3. Trainer submits the listing for review → `status='pending_review'`
     (server-side transition; `.clinerules` requires server-controlled state).
  4. Admin verifies → `status='active'` (or back to `draft` with feedback).
     `.clinerules` §10 assigns trainer verification to ADMIN.
- **RLS (optional hardening):** Neon Auth issues JWTs whose `sub` matches the
  auth user id, so policies like
  `USING (client_id = auth_user_id() OR trainer owns the booking …)`
  are feasible later as defense-in-depth under a restricted DB role. Not
  required for correctness while all access flows through server code — noted,
  not built now.
- **Banning:** `is_banned` checked in session resolution; banned users fail
  writes at the server boundary.

## 14. Booking State Model

```
  client creates ──→ ┌──────────┐
                     │ pending  │ ← payment attempt created; awaiting payment
                     └─┬──┬──┬──┘
        trainer        │  │  │  pending past expiry TTL (scheduled sweep)
        declines       │  │  └────────────→ 'expired'
        pre-payment    │  │                    (terminal)
        (terminal)     │  │
                       │  │ client cancels (any non-terminal state)
                       │  └────────────→ 'cancelled_by_client'
       payment SUCCEEDED (verified webhook/server retrieval,
       same transaction)              │
                     ▼                ▼
                'confirmed'      'cancelled_by_*'
                     │                 ▲
      session passes │   trainer cancels┘(confirmed bookings;
      & marked complete  refund obligation may arise — OPEN #4)
                     ▼
                'completed'  ← terminal; review eligibility begins
```

- **Confirmation rule (v1, DECIDED §21-D4):** `pending → confirmed` happens
  **only** when the payment succeeds — verified by signature-checked webhook or
  server-side provider retrieval — committed in the same transaction that
  writes `payments.status='succeeded'`. There is no unpaid confirmed state and
  no trainer-acceptance gate in v1.
- **Payment failure:** the payment attempt row becomes `'failed'`; the booking
  **stays `'pending'`** so the client may retry (new payment row — old attempts
  remain as history, §15). If no successful payment arrives before the expiry
  TTL, the sweep moves the booking to `'expired'`.
- **Client cancellation:** allowed from any non-terminal state
  (`pending` or `confirmed`) → `'cancelled_by_client'`, recording
  `cancelled_by` + reason. If the booking was already paid, a refund may be
  owed — policy **OPEN PRODUCT DECISION #4** (deferred); the schema already
  records who/when/why so the policy can land later without migration.
- **Trainer cancellation:** from `'confirmed'` (and pre-payment decline of a
  `'pending'` booking → `'declined'`) → `'cancelled_by_trainer'`; same refund
  caveat.
- **Terminal states:** `completed`, `declined`, `expired`,
  `cancelled_by_client`, `cancelled_by_trainer`. Rows are never reused.
- **Active statuses (for §19 overlap protection):** `'pending'` and
  `'confirmed'`. Everything else releases the time range.
- Refund obligations derive from who cancelled and when — exact fee/deadline
  split is **OPEN PRODUCT DECISION #4** (deferred, C-class).

## 15. Payment State Model

```
pending → processing → succeeded ──→ (later) refunded | partially_refunded
                     └→ failed (a new attempt creates a new row;
                        old rows remain as history)
```

- `succeeded` is written ONLY from verified provider confirmation (webhook or
  server-side retrieval), inside the same transaction that confirms the booking.
- One active attempt per booking enforced by the partial unique constraint.
- Webhooks are processed **idempotently**: `provider_ref` is UNIQUE, so a
  replayed delivery updates nothing new; handlers must tolerate out-of-order
  and duplicate events.
- Refunds update the same payment row in v1; a separate refunds ledger is §20
  if partial/multi-refunds become real.
- Whether `partially_refunded → refunded` (full refund after a partial one) is
  a legal transition is **undefined until OPEN PRODUCT DECISION #4 lands**;
  v1 code must not assume it either way.

## 16. Messaging Model

- Direct threads: one conversation per unordered client↔trainer pair.
  Canonical ordering (`pair_key_a < pair_key_b`, §5.11) + UNIQUE constraint
  guarantee that (A,B) and (B,A) resolve to the same thread; exactly 2 members
  in v1.
- Unread counts = messages newer than the reader's `last_read_at`
  (single-row update, no read-receipt table).
- Inbox ordering via `conversations.last_message_at`, maintained transactionally.
- Sending requires active membership + non-banned sender, checked server-side.

## 17. Review Model

- 1:1 with **completed** bookings (`booking_id UNIQUE`); author must be the
  booking's client; target trainer copied from the booking server-side.
  Creation is refused unless `bookings.status='completed'` at write time.
- Rating drives `rating_avg/review_count` transactionally; recompute job is the
  documented drift-recovery path (§5.12).
- Moderation: `hidden=true` removes from display + aggregates without
  destroying evidence. Deletion is not offered in v1.

## 18. Certification Verification Model

- Trainer submits claim (+ optional document URL) → `pending`.
- Admin works the queue (partial index on pending): `approved` or `rejected`
  (rejection requires reason + reviewer identity, DB-enforced CHECK).
- Decisions are immutable audit facts (§5.5): corrections happen by
  resubmission of a new certification row, never by editing a decided row.
- Public trust derives from approved certs + `trainer_profiles.verified`.

## 19. Availability Model

- Weekly template rules + dated exceptions; bookable slots computed on demand:
  `slots = expand(rules, date_range) − exceptions − overlapping active bookings`.
- Computation happens in UTC after interpreting rule times in the trainer's
  `timezone` using the IANA tz database **per concrete calendar date**, so
  offsets are always correct even across DST transitions (Bangkok has none, but
  the algorithm must not assume that — a trainer-set foreign timezone must
  still expand correctly). Slot granularity (15/30/60 min) is an app concern,
  not stored.
- Booking creation validates against computed availability server-side, then
  relies on the exclusion constraint for race safety.

## 20. Potential Future Extensions (explicitly NOT built now)

1. Text search indexes (pg_trgm/GIN) when trainer search ships.
2. `refunds` ledger table if multi/partial refunds become real.
3. `booking_items` if a service/package catalog requirement exists (#3).
4. `admin_audit_log` for privileged actions; optional DB triggers that harden
   certification/payment/review immutability beyond the application boundary.
5. RLS policies under a restricted app role (§13).
6. Push/email delivery outbox for notifications (#10).
7. Read replicas for analytics; Neon branching already isolates dev data.
8. Trainer payout/earnings ledger.
9. Multi-language content columns if English-first content ships.
10. Minimal `reports` entity (reporter, subject, category, description,
    status, resolver metadata, timestamps) — **only if** OPEN PRODUCT
    DECISION #13 resolves "reports" as user-submitted reporting.

---

# DATABASE ARCHITECTURE REVIEW (Revision 2 status)

## Confirmed decisions

- PostgreSQL on Neon; normalized relational design with FKs, CHECKs, unique
  constraints, and purposeful indexes throughout.
- Identity delegated to Neon Auth (`neon_auth` schema); `profiles` keyed by
  auth user id (`text`) without cross-schema FK; **every user-reference column
  is `text`** — Revision 2 corrected `trainer_profiles.profile_id` and
  `certifications.reviewed_by` from `bigint` (§22 audit).
- **16 tables** covering every documented domain; nothing speculative
  (`.clinerules` §06). One booking = one session for v1.
- Single primary role per account (`user`/`trainer`/`admin`), server-granted,
  server-enforced; trainer onboarding flow documented (§13).
- Booking confirmation = payment success, one transaction; complete state
  machine with cancellation paths from any non-terminal state (§14).
- Active-status GiST exclusion prevents double booking at DB level; race-safe
  by construction (§19).
- Money = integer satang + currency column; THB ratified as initial currency;
  server-computed snapshots; idempotent payments via unique `provider_ref`.
- Reviews anchored to completed bookings; aggregates maintained transactionally
  with a documented recompute recovery path.
- Certifications carry an admin verification lifecycle with immutable decisions
  and resubmission-based correction.
- Availability = weekly rules + dated exceptions; slots computed, never stored;
  DST-safe interpretation via the trainer's IANA timezone.
- Conversations deduplicated by canonical pair-key CHECK + UNIQUE.
- Timestamps `timestamptz` UTC; trigger-maintained `updated_at`; calendar
  semantics use `date`.
- Delete policy: ownership cascades, history restricts, moderation softens;
  profiles hard-delete excluded in v1 in favor of ban + anonymization (§23).

## Product decisions resolved by developer directive (Revision 2)

Recorded in §21 below: single-role accounts (#1), THB/satang (#2),
booking_items deferred (#3), payment-success confirmation (#12).

## Open product decisions

1. **~~Single vs multi-role users~~** — **DECIDED (A)**: one primary role per
   account in v1.
2. **~~Currency & money representation~~** — **DECIDED (A)**: THB in integer
   satang; multi-currency out of scope.
3. **Service catalog (`booking_items`)** — **DECIDED (A)**: deferred; v1 books
   one session per booking (see §21-D3 for the revisit trigger).
4. **Cancellation/refund policy** — deadlines and fee splits per cancelling
   party/timing. Schema records actor/reason already. **(C)**
5. **Payment provider** — none named anywhere; schema kept provider-generic.
   **(C — must resolve before the payments feature ships)**
6. **Chat scope** — direct client↔trainer threads only, or group/support too?
   **(C)**
7. **Specialty taxonomy governance** — seed-only vs admin CRUD. **(D)**
8. **Auto-verification rule** — does "all certs approved" flip `verified`
   automatically? **(C — needed when certification verification ships)**
9. **Review edit window details** — completed-bookings-only is the v1 rule;
   whether/when authors may edit is undecided. **(C)**
10. **Notification channels** — in-app only in v1; email/push undecided. **(C)**
11. **PDPA retention specifics** — strategy documented (§23); exact retention
    periods and erasure UX are legal/product calls. **(D — but schedule before
    public launch)**
12. **~~Booking confirmation trigger~~** — **DECIDED (A)**: payment success
    confirms.
13. **Reports scope (NEW)** — `PRODUCT.md`/`.clinerules` say Admin "manages
    reports" but define neither reportable subjects nor flow. Not modeled in
    this revision (per review guidance: ambiguity ≠ license to invent).
    Must be resolved as either a minimal reports entity (§20 item 10) or an
    analytics-only reading. **(C — before any admin tooling ships)**
14. **Pending-booking expiry TTL** — how long a `pending` booking holds its
    slot before the sweep expires it. Operational parameter for §14's sweep.
    **(C — set before bookings ship)**

Classification legend: **A** decided now · **B** required before database
implementation · **C** deferred until feature implementation · **D** future /
post-MVP. **No B-class items remain** — nothing blocks migration 001.

## Potential risks

- No cross-schema FK to `neon_auth` → integrity relies on disciplined writes;
  mitigated by a single session-resolution path + periodic reconciliation job
  (compare `profiles` ids against `neon_auth.user` ids).
- Exclusion constraint requires the `btree_gist` extension — provisioned and
  verified in migration 001 (available on Neon).
- Denormalized values (`rating_avg/review_count`, `last_message_at`) can drift
  under bugs; recompute jobs documented as the recovery path, not urgent.
- Query-time slot computation costs CPU; fine at marketplace scale, add
  caching only if measured as hot.
- ENUM churn requires `ALTER TYPE` migrations — acceptable at this vocabulary stability.
- PDPA erasure flow (§23) is strategy-only until OPEN #11 lands; do not ship
  account-deletion UX before it does.

## Recommended implementation order

1. Extensions (`btree_gist`) + enums + shared `set_updated_at()` trigger
2. `profiles`
3. `trainer_profiles`, `specialties`, `trainer_specialties`, `trainer_media`
4. `certifications`
5. `availability_rules`, `availability_exceptions`
6. `favorites`
7. `bookings` (exclusion constraint) — highest-risk table, isolated migration,
   plus a scripted concurrency test (parallel overlapping inserts must fail)
8. `payments`
9. `conversations`, `conversation_members`, `messages`
10. `reviews` (+ aggregate maintenance)
11. `notifications`

Implementation strategy (documentation-only here): Drizzle ORM + Drizzle Kit;
each step ships as one Drizzle migration run against `DATABASE_URL_UNPOOLED`
(direct connection — pooled URL is for app traffic only), applied to a Neon dev
branch first and verified with real queries before production.

---

## 21. Decision Log (Revision 2)

Per `.clinerules` §54 — Decision / Reason / Trade-offs:

- **D1 — Single primary role per account.** Reason: matches `PRODUCT.md`
  role definitions and keeps authorization checks trivially correct.
  Trade-off: a trainer cannot book trainers in v1; revisiting adds a membership
  concept later.
- **D2 — THB, integer satang, per-row currency.** Reason: Thai-first durable
  constraint; floats forbidden. Trade-off: rate currency implicit-THB on
  `trainer_profiles`; acceptable until multi-currency is ever required.
- **D3 — One booking = one session; `booking_items` deferred.** Reason:
  `PRODUCT.md` journey describes single-session booking; `.clinerules` §06
  forbids speculative tables and says the exact schema follows requirements.
  Trade-off: no line-item pricing. Revisit trigger: a documented requirement
  for multi-service bookings, packages, or per-item catalogs.
- **D4 — Payment success ⇒ booking confirmed.** Reason: both `PRODUCT.md` and
  `.clinerules` §01 order the journey pay → confirmation; removes the
  unpaid-confirmed ambiguity flagged in review. Trade-off: trainer decline
  post-payment becomes a cancellation with potential refund (policy OPEN #4).
- **D15 — One consolidated initial migration** (`drizzle/0000_sharp_wasp.sql`)
  instead of 11 staged migrations. Reason: drizzle-kit derives the correct
  acyclic order from the schema graph; staging adds no isolation before launch,
  and the highest-risk piece (bookings exclusion) is verified in isolation by
  `scripts/test-overlap.mjs`. Trade-off: a large first migration; every later
  change ships as an incremental generated diff.
- **D16 — Custom neon-http applier** (`scripts/db-apply.mjs`) instead of
  `drizzle-kit migrate`. Reason: this environment blocks the WebSocket
  transport to the direct endpoint, which kit's serverless driver requires;
  the applier reuses kit's own `--> statement-breakpoint` splitting, tracks
  applied files in `drizzle_fitconnect_migrations`, and offers `--reset` for
  disposable dev branches. Trade-off: statements commit sequentially (not as
  one transaction) — a failed apply is recovered by reset+reapply on dev.


## 22. Referential Type Audit (Revision 2)

All columns referencing `profiles.id text`:

| Column | Declared type | Status |
| --- | --- | --- |
| `trainer_profiles.profile_id` | ~~bigint~~ → `text` | **fixed (critical)** |
| `certifications.reviewed_by` | ~~bigint~~ → `text` | **fixed (critical)** · ON DELETE NO ACTION now explicit |
| `bookings.client_id` | text | ok |
| `bookings.cancelled_by` | text | ok |
| `reviews.author_id` | text | ok |
| `conversation_members.profile_id` | text | ok |
| `messages.sender_id` | text | ok |
| `favorites.profile_id` | text | ok |
| `notifications.profile_id` | text | ok |
| `conversations.pair_key_a/b` | text | ok |

No authentication fields (password, email credential, session, secret) exist
in application tables. Neon Auth owns identity end-to-end.

## 23. PDPA / Data Retention Strategy (planning level)

No privacy system is built in this revision; this is the recorded strategy.

- **Deletable / anonymizable (identity-linked):** `profiles.display_name`,
  `avatar_url`, `phone`; `messages.body` (or whole threads where lawful);
  `notifications`; `favorites`; availability data; certification evidence URLs
  (`document_url`, `credential_url`). Mechanism: update-in-place anonymization
  (e.g., `display_name='Deleted user'`, PII columns nulled) so FK targets stay
  valid — which is why `reviews.author_id`/`messages.sender_id` are RESTRICT.
- **Retention candidates (financial/legal):** `payments` rows (incl.
  `raw_payload`) and `bookings` financial facts (amounts, status, timestamps)
  are retained with references anonymized rather than deleted; `reviews` are
  retained (rating integrity) with the author anonymized; certification
  *decisions* retained as audit facts, evidence links stripped.
- **Exact retention periods: not specified in project sources** — a future
  legal/product decision (OPEN #11). Until then: ban-first v1, no
  account-deletion UX.

---

*End of architecture document. Implementation (Drizzle schema + migrations)
may begin; remaining open decisions are C/D-class and gate features, not
migration 001.*
