import Container from "@/components/ui/container";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-background">
      <Container className="flex flex-col gap-1 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} FitConnect</p>
        <p>ฟิตเคอนเน็ต — เทรนเนอร์ที่ใช่ ใกล้ตัวคุณ</p>
      </Container>
    </footer>
  );
}
