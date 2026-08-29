import { createNeonAuth } from "@neondatabase/auth/next/server";

/**
 * Singleton Neon Auth server instance (lib/auth/server.ts).
 * Source: @neondatabase/auth README / next/server typings.
 * - `.handler()`  → app/api/auth/[...path]/route.ts
 * - `.middleware()` → middleware.ts (route protection + session refresh)
 * - `.getSession()` / Better Auth methods → server components / actions
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
    sessionDataTtl: 300, // 5 min session cache (default)
  },
});
