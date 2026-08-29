import { auth } from "@/lib/auth/server";

/**
 * Neon Auth API proxy — mounts the Better Auth endpoints on our own origin so
 * session cookies are same-domain, proxying to Neon Auth per the SDK contract.
 * (app/api/auth/[...path]/route.ts)
 */
export const { GET, POST, PUT, PATCH, DELETE } = auth.handler();
