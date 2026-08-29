"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth/client";

/**
 * Client-side login status for the header — hydrates once on the browser so
 * the page shell stays statically renderable (no cookies on the server).
 */
export default function AuthStatus({ desktopOnly }: { desktopOnly?: boolean }) {
  const { data: session } = authClient.useSession();

  if (session?.user) {
    if (desktopOnly) {
      return (
        <div className="flex items-center gap-4">
          <Link
            href="/chat"
            className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-ink hover:text-brand active:text-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            แชท
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-ink hover:text-brand active:text-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            โปรไฟล์
          </Link>
        </div>
      );
    }
    return null;
  }

  return (
    <Link
      href="/auth/sign-in"
      className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-brand px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-10 sm:px-4 sm:text-sm"
    >
      เข้าสู่ระบบ
    </Link>
  );
}
