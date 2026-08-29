import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/ui/button";
import Container from "@/components/ui/container";
import Input from "@/components/ui/input";
import TrainerCard from "@/components/trainer/trainer-card";
import { listTrainers } from "@/lib/db/queries/trainers";

export const metadata: Metadata = {
  title: "FitConnect — ค้นหาและจองเทรนเนอร์ส่วนตัวที่น่าเชื่อถือ",
  description:
    "เชื่อมต่อคุณกับเทรนเนอร์ส่วนตัวที่ผ่านการยืนยันตัวตนและใบรับรอง ค้นหาตามเป้าหมาย ราคา และทำเลใกล้คุณ",
};

const CATEGORIES = [
  { label: "🔥 ลดน้ำหนัก", query: "ลดน้ำหนัก" },
  { label: "🏋️ เวทเทรนนิ่ง", query: "เวทเทรนนิ่ง" },
  { label: "🧘 โยคะ & พิลาทิส", query: "โยคะ" },
  { label: "🥊 มวยไทย", query: "มวยไทย" },
  { label: "💆 ออฟฟิศซินโดรม", query: "ออฟฟิศซินโดรม" },
  { label: "🏃 วิ่ง & มาราธอน", query: "วิ่ง" },
];

const STEPS = [
  {
    step: "01",
    title: "ค้นหาเทรนเนอร์ที่ใช่",
    description: "เลือกจากความเชี่ยวชาญ ทำเลใกล้บ้าน งบประมาณ และรีวิวจริงจากผู้เรียน",
  },
  {
    step: "02",
    title: "แชทปรึกษา & จองเวลา",
    description: "พูดคุยเป้าหมายและตารางเวลาที่คุณสะดวก แล้วกดจองเซสชันได้ทันที",
  },
  {
    step: "03",
    title: "เริ่มเทรน & ติดตามผล",
    description: "ออกกำลังกายตามเป้าหมาย พร้อมระบบบันทึกเส้นทาง GPS และระยะทาง",
  },
];

const TRUST_POINTS = [
  {
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    title: "ยืนยันใบรับรองจริง",
    desc: "ตรวจสอบคุณวุฒิและประวัติเทรนเนอร์ทุกท่านอย่างเข้มงวด",
  },
  {
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    title: "แชทพูดคุยได้ทันที",
    desc: "ปรึกษารายละเอียดและนัดหมายผ่านระบบแชทในแอป",
  },
  {
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-brand" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
    title: "ราคาโปร่งใส ชัดเจน",
    desc: "แสดงเรทราคารายชั่วโมงชัดเจน ไม่มีค่าธรรมเนียมแอบแฝง",
  },
];

export default async function Home() {
  // Fetch top 3 featured trainers for homepage showcase
  const { items: featuredTrainers } = await listTrainers({
    sort: "rating",
    page: 1,
  });
  const topTrainers = featuredTrainers.slice(0, 3);

  return (
    <div className="flex flex-col">
      {/* Hero & Search Section */}
      <section className="border-b border-line bg-gradient-to-b from-brand-tint/50 via-surface-muted to-background py-10 sm:py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(380px,0.9fr)] lg:gap-14">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-tint px-3.5 py-1 text-xs font-semibold text-brand">
                <span>🌟 แพลตฟอร์มเทรนเนอร์ส่วนตัวอันดับ 1</span>
              </div>
              <h1 className="mt-4 [overflow-wrap:anywhere] text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                หาเทรนเนอร์ที่เข้าใจ{" "}
                <span className="text-brand">เป้าหมายของคุณ</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                ค้นหาและเปรียบเทียบเทรนเนอร์จากความเชี่ยวชาญ ราคา และรีวิวจริง
                นัดหมายและเริ่มฝึกเพื่อสุขภาพที่ดีขึ้นได้ในที่เดียว
              </p>

              {/* Quick Category Chips */}
              <div className="mt-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  หมวดหมู่ยอดนิยม
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.label}
                      href={`/trainers?q=${encodeURIComponent(cat.query)}`}
                      className="inline-flex items-center rounded-full border border-line bg-background px-3 py-1.5 text-xs font-medium text-ink shadow-2xs transition-all hover:border-brand hover:bg-brand-tint-soft hover:text-brand active:scale-95"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Search Card */}
            <div className="rounded-2xl border border-line bg-background p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-ink sm:text-2xl">ค้นหาเทรนเนอร์</h2>
              <p className="mt-1 text-sm text-ink-muted">
                ระบุเป้าหมายหรือทำเลเพื่อดูเทรนเนอร์ที่ตรงใจคุณ
              </p>
              <form action="/trainers" className="mt-6 space-y-4">
                <div>
                  <label htmlFor="home-q" className="block text-xs font-semibold uppercase tracking-wide text-ink">
                    เป้าหมายหรือความเชี่ยวชาญ
                  </label>
                  <Input
                    id="home-q"
                    name="q"
                    className="mt-1.5 h-11 bg-background px-4 text-sm sm:h-12 sm:text-base"
                    placeholder="เช่น ลดน้ำหนัก, เพาะกาย, ยืดกล้ามเนื้อ"
                  />
                </div>
                <div>
                  <label htmlFor="home-city" className="block text-xs font-semibold uppercase tracking-wide text-ink">
                    พื้นที่หรือเมือง
                  </label>
                  <Input
                    id="home-city"
                    name="city"
                    className="mt-1.5 h-11 bg-background px-4 text-sm sm:h-12 sm:text-base"
                    placeholder="เช่น กรุงเทพฯ, เชียงใหม่, นนทบุรี"
                  />
                </div>
                <Button type="submit" size="lg" className="mt-2 h-12 w-full text-base font-semibold shadow-xs">
                  ค้นหาเทรนเนอร์เลย
                </Button>
              </form>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Trainers Section */}
      {topTrainers.length > 0 && (
        <section className="py-12 sm:py-16">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  FEATURED TRAINERS
                </span>
                <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
                  เทรนเนอร์แนะนำยอดนิยม
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  เทรนเนอร์ที่ผ่านการตรวจสอบและได้รับคะแนนรีวิวสูงสุดจากผู้เรียน
                </p>
              </div>
              <Link
                href="/trainers"
                className="inline-flex items-center text-sm font-semibold text-brand hover:text-brand-bright hover:underline"
              >
                ดูเทรนเนอร์ทั้งหมด ({featuredTrainers.length}) →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topTrainers.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* How It Works Section */}
      <section className="border-t border-line bg-surface-muted py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-brand">
              HOW IT WORKS
            </span>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              3 ขั้นตอนง่ายๆ ในการเริ่มต้น
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              เชื่อมต่อกับเทรนเนอร์มืออาชีพและเริ่มต้นการออกกำลังกายที่มีประสิทธิภาพ
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-2xl border border-line bg-background p-6 shadow-2xs transition-all hover:shadow-sm"
              >
                <div className="text-3xl font-black text-brand/25 sm:text-4xl">
                  {step.step}
                </div>
                <h3 className="mt-3 text-lg font-bold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Trust & Benefits Section */}
      <section className="border-t border-line py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 sm:grid-cols-3">
            {TRUST_POINTS.map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-tint">
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA Banner */}
      <section className="bg-brand py-12 text-white sm:py-16">
        <Container className="text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            พร้อมเปลี่ยนเป้าหมายให้เป็นจริงแล้วหรือยัง?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            ค้นหาเทรนเนอร์ที่ใช่สำหรับคุณวันนี้ แล้วเริ่มต้นเซสชันแรกของคุณได้ทันที
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/trainers"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-8 font-semibold text-brand transition-transform hover:scale-105 active:scale-95 shadow-sm"
            >
              ค้นหาเทรนเนอร์เลย
            </Link>
            <Link
              href="/auth/sign-up"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-white/40 px-6 font-semibold text-white transition-colors hover:bg-white/10"
            >
              สมัครสมาชิกฟรี
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
