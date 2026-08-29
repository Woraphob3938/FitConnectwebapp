import Link from "next/link";
import Container from "@/components/ui/container";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-background pb-24 pt-8 md:pb-8">
      <Container className="flex flex-col gap-4 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-ink">FitConnect (ฟิตเคอนเน็ต)</p>
          <p className="text-xs text-ink-muted">
            แพลตฟอร์มค้นหาและจองเทรนเนอร์ส่วนตัวที่น่าเชื่อถือ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
          <Link href="/trainers" className="hover:text-brand">
            ค้นหาเทรนเนอร์
          </Link>
          <Link href="/activities" className="hover:text-brand">
            บันทึกกิจกรรม
          </Link>
          <span>© {new Date().getFullYear()} FitConnect</span>
        </div>
      </Container>
    </footer>
  );
}
