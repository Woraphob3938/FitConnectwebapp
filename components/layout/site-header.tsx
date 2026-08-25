import Link from "next/link";
import Container from "@/components/ui/container";

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          FitConnect
        </Link>
        <nav aria-label="เมนูหลัก" className="flex items-center gap-6">
          <Link
            href="/trainers"
            className="text-sm font-medium text-ink hover:text-brand"
          >
            ค้นหาเทรนเนอร์
          </Link>
          <span
            aria-disabled="true"
            className="hidden text-sm text-ink-muted sm:inline"
            title="จะเปิดใช้งานพร้อมระบบสมาชิก"
          >
            เข้าสู่ระบบ · เร็วๆ นี้
          </span>
        </nav>
      </Container>
    </header>
  );
}
