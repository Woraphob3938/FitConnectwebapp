// Loads ../.env.local into process.env for standalone scripts (pre-set vars win).
// Strips libpq-only query params (channel_binding/sslmode) that the neon()
// HTTP driver rejects — the driver always uses TLS HTTPS anyway.
import { readFileSync } from "node:fs";

for (const line of readFileSync(
  new URL("../.env.local", import.meta.url),
  "utf8",
).split(/\r?\n/)) {
  const match = /^([A-Z_][A-Z0-9_]*)=(.*)$/.exec(line);
  if (match && process.env[match[1]] === undefined) {
    let value = match[2].trim();
    // Strip one pair of wrapping quotes (node --env-file semantics).
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (
      (match[1] === "DATABASE_URL" || match[1] === "DATABASE_URL_UNPOOLED") &&
      value.includes("?")
    ) {
      value = value.slice(0, value.indexOf("?"));
    }
    process.env[match[1]] = value;
  }
}
