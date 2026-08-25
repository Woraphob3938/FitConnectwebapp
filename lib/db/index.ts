import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Application database client (server-side only).
 * Uses the POOLED connection string — app traffic per DATABASE_ARCHITECTURE.md §1.9.
 */
export const db = drizzle(neon(process.env.DATABASE_URL!), { schema });

export { schema };
