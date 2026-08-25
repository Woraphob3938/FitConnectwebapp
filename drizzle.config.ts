import { defineConfig } from "drizzle-kit";
import { readFileSync } from "node:fs";

/**
 * Migrations must run against the DIRECT (unpooled) Neon connection.
 * Loads .env.local without adding a dependency; pre-set env vars win.
 */
function loadDotEnv(path = ".env.local") {
  try {
    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const match = /^([A-Z_][A-Z0-9_]*)=(.*)$/.exec(line);
      if (match && process.env[match[1]] === undefined) {
        let value = match[2].trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        process.env[match[1]] = value;
      }
    }
  } catch {
    // .env.local is optional (e.g. CI injects env directly)
  }
}
loadDotEnv();

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
