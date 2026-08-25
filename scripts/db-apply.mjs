// Sequential migration runner over the Neon HTTP driver (no WebSocket needed).
// Executes ./drizzle/*.sql in order, tracked in drizzle_fitconnect_migrations.
// Why not `drizzle-kit migrate`: this machine blocks wss to the direct endpoint;
// generation stays with drizzle-kit (see DATABASE_ARCHITECTURE.md §21-D16).
import "./load-env.mjs";
import { readdirSync, readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "";
if (!url) {
  console.error("No DATABASE_URL_UNPOOLED / DATABASE_URL provided");
  process.exit(1);
}
const client = neon(url);

// Destructive dev helper: `node scripts/db-apply.mjs --reset`
if (process.argv.includes("--reset")) {
  await client`DROP SCHEMA IF EXISTS public CASCADE`;
  await client`CREATE SCHEMA public`;
  console.log("public schema reset");
}

await client`
  CREATE TABLE IF NOT EXISTS drizzle_fitconnect_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`;

const applied = new Set(
  (await client`SELECT name FROM drizzle_fitconnect_migrations`).map(
    (r) => r.name,
  ),
);

const files = readdirSync("./drizzle")
  .filter((f) => f.endsWith(".sql"))
  .sort();

let ran = 0;
for (const file of files) {
  if (applied.has(file)) {
    console.log(`skip (applied): ${file}`);
    continue;
  }
  const content = readFileSync(`./drizzle/${file}`, "utf8");
  const statements = content
    .split("--> statement-breakpoint")
    .map((s) => s.trim())
    .filter(Boolean);
  console.log(`applying: ${file} (${statements.length} statements)`);
  // Sequential autocommit: neon-http's transaction() only accepts a batched
  // array of tagged queries, which does not fit arbitrary DDL strings.
  // Recovery path for a failed apply: `node scripts/db-apply.mjs --reset`.
  for (const [i, statement] of statements.entries()) {
    try {
      await client.query(statement);
    } catch (error) {
      console.error(`FAILED in ${file}, statement ${i + 1}:`);
      console.error(statement.slice(0, 160));
      throw error;
    }
  }
  await client`INSERT INTO drizzle_fitconnect_migrations (name) VALUES (${file})`;
  ran += 1;
}

console.log(ran === 0 ? "nothing to apply" : `applied ${ran} migration(s)`);
