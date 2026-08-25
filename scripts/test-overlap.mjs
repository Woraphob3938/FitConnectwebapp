// Functional proof of bookings_no_overlap: overlapping INSERT must fail,
// adjacent and non-conflicting inserts must succeed. Cleans up after itself.
import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL);
const suffix = Date.now().toString(36);
const clientId = `test-client-${suffix}`;
const trainerId = `test-trainer-${suffix}`;

try {
  await sql`
    INSERT INTO profiles (id, display_name)
    VALUES (${clientId}, 'Overlap Test Client')
  `;
  await sql`
    INSERT INTO profiles (id, role, display_name)
    VALUES (${trainerId}, 'trainer', 'Overlap Test Trainer')
  `;
  const [tp] = await sql`
    INSERT INTO trainer_profiles (profile_id, slug, headline, bio, city, hourly_rate)
    VALUES (${trainerId}, ${"overlap-test-" + suffix}, 'h', 'b', 'Bangkok', 50000)
    RETURNING id
  `;

  const insert = (start, end) => sql`
    INSERT INTO bookings
      (client_id, trainer_profile_id, scheduled_start, scheduled_end, price_amount)
    VALUES (${clientId}, ${tp.id}, ${start}, ${end}, 50000)
  `;

  await insert("2026-09-01T02:00:00Z", "2026-09-01T03:00:00Z"); // 09:00 ICT

  let overlapBlocked = false;
  try {
    await insert("2026-09-01T02:30:00Z", "2026-09-01T03:30:00Z"); // overlaps first
  } catch {
    overlapBlocked = true;
  }

  let adjacentAllowed = false;
  try {
    await insert("2026-09-01T03:00:00Z", "2026-09-01T04:00:00Z"); // touches, no overlap ([) bounds)
    adjacentAllowed = true;
  } catch {}

  console.log("overlapping insert blocked:", overlapBlocked);
  console.log("adjacent insert allowed:", adjacentAllowed);
  const pass = overlapBlocked && adjacentAllowed;
  console.log(pass ? "CONSTRAINT TEST PASS" : "CONSTRAINT TEST FAIL");
  process.exit(pass ? 0 : 1);
} finally {
  await sql`DELETE FROM bookings WHERE client_id = ${clientId}`;
  await sql`DELETE FROM trainer_profiles WHERE id IN (
    SELECT trainer_profile_id FROM trainer_profiles WHERE profile_id = ${trainerId}
  )`.catch(() => {});
  await sql`DELETE FROM trainer_profiles WHERE profile_id = ${trainerId}`.catch(() => {});
  await sql`DELETE FROM profiles WHERE id IN (${clientId}, ${trainerId})`.catch(() => {});
}
