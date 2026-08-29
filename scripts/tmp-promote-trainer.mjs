// DEV-ONLY helper: promote the test account to a trainer and relink the
// seed-somchai trainer profile so the dashboard can be verified end-to-end.
import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? "");

// Pick the most recently created profile (the browser-signed-up test account).
const [profile] = await sql`
  SELECT id FROM profiles WHERE display_name = 'ผู้ใช้ทดสอบ' ORDER BY created_at DESC LIMIT 1
`;
if (!profile) {
  console.error("test profile not found");
  process.exit(1);
}

// Relink seed-somchai's trainer profile to this account.
await sql`
  UPDATE trainer_profiles SET profile_id = ${profile.id} WHERE slug = 'seed-somchai'
`;
// Promote the account role.
await sql`
  UPDATE profiles SET role = 'trainer' WHERE id = ${profile.id}
`;

console.log(`promoted ${profile.id} to trainer (seed-somchai)`);