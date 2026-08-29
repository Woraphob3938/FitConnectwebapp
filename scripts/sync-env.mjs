// Rewrites DATABASE_URL / DATABASE_URL_UNPOOLED in ../.env.local with
// NEW_POOLED / NEW_UNPOOLED from env, preserving every other line,
// then immediately proves connectivity with the freshly written values.
import { readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const path = new URL("../.env.local", import.meta.url);
const pooled = process.env.NEW_POOLED ?? "";
const unpooled = process.env.NEW_UNPOOLED ?? pooled;
if (!pooled) {
  console.error("NEW_POOLED missing");
  process.exit(1);
}

const overrides = {
  DATABASE_URL: pooled,
  DATABASE_URL_UNPOOLED: unpooled,
};

const lines = readFileSync(path, "utf8").split(/\r?\n/);
const seen = new Set();
const out = lines.map((line) => {
  const match = /^([A-Z_][A-Z0-9_]*)=/.exec(line);
  if (match && match[1] in overrides) {
    seen.add(match[1]);
    return `${match[1]}=${overrides[match[1]]}`;
  }
  return line;
});
for (const key of Object.keys(overrides)) {
  if (!seen.has(key)) out.push(`${key}=${overrides[key]}`);
}
writeFileSync(path, out.join("\n"), "utf8");
console.log("written: pooled len", pooled.length, "| unpooled len", unpooled.length);

// Immediate proof using the exact strings just written.
for (const [label, conn] of [
  ["unpooled direct", unpooled],
  ["pooled app", pooled],
]) {
  try {
    const c = neon(conn);
    await c`SELECT 1`;
    console.log(`connect ${label}: OK`);
  } catch (error) {
    console.log(`connect ${label}: FAIL — ${String(error.message).slice(0, 60)}`);
    process.exitCode = 1;
  }
}
