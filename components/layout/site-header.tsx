import Link from "next/link";
import Container from "@/components/ui/container";
import AuthStatus from "@/components/layout/auth-status";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/95 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 shrink-0 items-center text-lg font-bold tracking-tight text-brand active:text-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-xl"
        >
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white shadow-sm">
              FC
            </span>
            <span>FitConnect</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex md:items-center md:gap-6">
          <Link
            href="/trainers"
            className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-ink hover:text-brand active:text-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            ค้นหาเทรนเนอร์
          </Link>
          <Link
            href="/activities"
            className="inline-flex min-h-11 items-center whitespace-nowrap text-sm font-medium text-ink hover:text-brand active:text-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            กิจกรรม
          </Link>
          <AuthStatus desktopOnly />
        </nav>

        {/* Mobile Header Right (Auth Quick Action) */}
        <div className="flex items-center gap-2 md:hidden">
          <AuthStatus />
        </div>
      </Container>
    </header>
  );
}
