import { auth } from "@/lib/auth/server";

/**
 * Route protection via Neon Auth middleware. Protects private/account sections;
 * redirects unauthenticated users to /auth/sign-in.
 */
export default auth.middleware();

export const config = {
  matcher: [
    "/account/:path*",
    "/profile/:path*",
    "/favorites/:path*",
    "/dashboard/:path*",
    "/activities/:path*",
    "/auth/account/:path*",
    "/chat/:path*",
    "/trainer/:path*",
    "/bookings/:path*",
  ],
};