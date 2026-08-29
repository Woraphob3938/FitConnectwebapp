"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

/**
 * Client-side login status for the header — hydrates once on the browser so
 * the page shell stays statically renderable (no cookies on the server).
 *
 * When the user is signed in, this renders a profile link + logout button.
 */
export default function AuthStatus({ desktopOnly }: { desktopOnly?: boolean }) {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } catch {
      // Best-effort; if it fails the session cookie still expires eventually.
      setSigningOut(false);
    }
  }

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
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-danger/30 bg-background px-3.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 hover:border-danger/50 active:bg-danger/20 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger sm:h-10 sm:px-4 sm:text-sm cursor-pointer"
          >
            {signingOut ? "กำลังออก…" : "ออกจากระบบ"}
          </button>
        </div>
      );
    }

    /* Mobile: compact logout button in header */
    return (
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-danger/30 bg-background px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger cursor-pointer"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        {signingOut ? "กำลังออก…" : "ออก"}
      </button>
    );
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
