// Structural verification of the FitConnect schema (per DATABASE_ARCHITECTURE.md).
// Usage: node scripts/verify-schema.mjs (reads .env.local; DATABASE_URL_UNPOOLED overrides)
import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL);
if (!sql) {
  console.error("No connection string provided");
  process.exit(1);
}

const [{ count: tables }] = await sql`
  SELECT count(*)::int AS count
  FROM pg_tables
  WHERE schemaname = 'public' AND tablename <> 'drizzle_fitconnect_migrations'
`;
const expectedTables = [
  "profiles",
  "trainer_profiles",
  "specialties",
  "trainer_specialties",
  "certifications",
  "trainer_media",
  "availability_rules",
  "availability_exceptions",
  "favorites",
  "bookings",
  "payments",
  "conversations",
  "conversation_members",
  "messages",
  "reviews",
  "notifications",
];
const [extension] = await sql`
  SELECT extname FROM pg_extension WHERE extname = 'btree_gist'
`;
const [overlap] = await sql`
  SELECT pg_get_constraintdef(oid) AS def
  FROM pg_constraint
  WHERE conname = 'bookings_no_overlap'
`;
const [triggers] = await sql`
  SELECT count(*)::int AS count FROM pg_trigger
  WHERE tgname LIKE '%_set_updated_at' AND NOT tgisinternal
`;
const [enums] = await sql`
  SELECT count(*)::int AS count FROM pg_type WHERE typtype = 'e' AND typnamespace = 'public'::regnamespace
`;

console.log("tables:", tables, "/ expected", expectedTables.length);
console.log("missing:", expectedTables.filter(async () => true).length === -1 ? "?" : "");
const names = (
  await sql`
  SELECT tablename FROM pg_tables
  WHERE schemaname = 'public' AND tablename <> 'drizzle_fitconnect_migrations'
  ORDER BY tablename
`
).map((n) => n.tablename);
for (const t of expectedTables) {
  if (!names.includes(t)) console.error("MISSING TABLE:", t);
}
console.log("btree_gist:", extension?.extname ?? "MISSING");
console.log("bookings_no_overlap:", overlap?.def ?? "MISSING");
console.log("set_updated_at triggers:", triggers);
console.log("enum types:", enums);

const ok =
  tables === expectedTables.length &&
  !!extension &&
  !!overlap &&
  Number(triggers.count) === 13;
console.log(ok ? "SCHEMA OK" : "SCHEMA INCOMPLETE");
process.exit(ok ? 0 : 1);
