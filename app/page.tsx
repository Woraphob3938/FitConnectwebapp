import Container from "@/components/ui/container";
import Button from "@/components/ui/button";
import Card, {
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Input from "@/components/ui/input";
import Skeleton from "@/components/ui/skeleton";

/**
 * Foundation smoke-test page — verifies design tokens, Sarabun typography,
 * Thai text rendering, and base UI primitives. This is NOT the marketplace;
 * product surfaces arrive in later phases.
 */
export default function Home() {
  return (
    <section className="flex-1">
      <Container className="py-16 sm:py-24">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            ฟิตเคอนเน็ต
          </h1>
          <p className="mt-4 text-lg text-ink-muted">
            แพลตฟอร์มที่เชื่อมต่อคุณกับเทรนเนอร์ส่วนตัวที่น่าเชื่อถือ —
            ค้นหา เปรียบเทียบ จอง และชำระเงิน ในที่เดียว
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button>เริ่มต้นใช้งาน</Button>
            <Button variant="outline">ดูเทรนเนอร์</Button>
          </div>
        </div>

        <Card className="mt-12 max-w-md">
          <CardHeader>
            <CardTitle>Design system foundation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="กรอกอีเมลของคุณ" />
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-white">
                Primary
              </span>
              <span className="inline-flex items-center rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                Outline
              </span>
              <span className="inline-flex items-center rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-medium text-brand">
                Tint
              </span>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}
