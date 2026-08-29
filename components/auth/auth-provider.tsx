"use client";

import { NeonAuthUIProvider } from "@neondatabase/auth-ui";
import { authClient } from "@/lib/auth/client";

/**
 * Wraps auth pages with the Neon Auth UI provider.
 * `className="w-full"` is required: the (auth) layout is a centered flex
 * column, so the wrapper would otherwise shrink-to-fit and squeeze every
 * auth card narrower than its intended max-width.
 */
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NeonAuthUIProvider authClient={authClient} redirectTo="/" className="w-full">
      {children}
    </NeonAuthUIProvider>
  );
}
