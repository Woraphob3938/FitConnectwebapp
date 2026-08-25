import "./load-env.mjs";
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL_UNPOOLED);
const [p] = await sql`SELECT count(*)::int AS c FROM profiles`;
const [t] = await sql`SELECT count(*)::int AS c FROM trainer_profiles`;
const [b] = await sql`SELECT count(*)::int AS c FROM bookings`;
console.log("profiles:", p.c, "trainers:", t.c, "bookings:", b.c);
