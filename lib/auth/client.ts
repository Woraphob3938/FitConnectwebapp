"use client";

import { createAuthClient } from "@neondatabase/auth/next";

/**
 * Client-side auth client for Next.js.
 * The Next.js entry point resolves the same-origin /api/auth endpoint safely
 * in both the server prerender and the browser hydration pass.
 */
export const authClient = createAuthClient();
