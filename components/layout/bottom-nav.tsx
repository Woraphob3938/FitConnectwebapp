"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  {
    label: "หน้าแรก",
    href: "/",
    exact: true,
    icon: (active: boolean) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.75"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    label: "ค้นหา",
    href: "/trainers",
    exact: false,
    icon: (active: boolean) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={active ? "2.25" : "1.75"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    label: "กิจกรรม",
    href: "/activities",
    exact: false,
    icon: (active: boolean) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={active ? "2.25" : "1.75"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    label: "ข้อความ",
    href: "/chat",
    exact: false,
    icon: (active: boolean) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.75"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    label: "โปรไฟล์",
    href: "/profile",
    exact: false,
    icon: (active: boolean) => (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.75"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  // Don't show bottom nav inside active chat threads or recorder where full height is needed
  const isDedicatedScreen =
    pathname.startsWith("/chat/") && pathname !== "/chat";

  if (isDedicatedScreen) {
    return null;
  }

  return (
    <nav
      aria-label="เมนูหลักสำหรับมือถือ"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand ${
                isActive
                  ? "font-semibold text-brand"
                  : "font-medium text-ink-muted hover:text-ink active:text-brand"
              }`}
            >
              <div
                className={`relative flex items-center justify-center rounded-full p-1 transition-transform ${
                  isActive ? "scale-110" : ""
                }`}
              >
                {item.icon(isActive)}
              </div>
              <span className="truncate leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
