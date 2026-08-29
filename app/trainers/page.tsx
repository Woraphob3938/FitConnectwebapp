import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import Container from "@/components/ui/container";
import MobileFilterDrawer from "@/components/trainer/mobile-filter-drawer";
import TrainerCard from "@/components/trainer/trainer-card";
import TrainerFilters from "@/components/trainer/trainer-filters";
import { db } from "@/lib/db";
import { specialties as specialtiesTable } from "@/lib/db/schema";
import { listTrainers } from "@/lib/db/queries/trainers";
import { parseTrainerSearch, type TrainerSearch } from "@/lib/validations/trainer-search";

export const metadata: Metadata = {
  title: "ค้นหาเทรนเนอร์",
  description:
    "ค้นหาและเปรียบเทียบเทรนเนอร์ส่วนตัวที่ได้รับการยืนยัน — ตามความเชี่ยวชาญ เมือง ราคา และคะแนนรีวิว",
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Filter inputs are in BAHT; the DB stores satang. */
function withBahtConversion(
  sp: Record<string, string | string[] | undefined>,
): Record<string, string | string[] | undefined> {
  const raw = { ...sp };
  for (const key of ["minPrice", "maxPrice"]) {
    const value = raw[key];
    if (typeof value === "string" && value !== "" && Number.isFinite(Number(value))) {
      raw[key] = String(Number(value) * 100);
    }
  }
  return raw;
}

function buildQuery(
  params: TrainerSearch,
  overrides: Partial<TrainerSearch> = {},
): string {
  const merged: Record<string, string> = {};
  for (const [key, value] of Object.entries({ ...params, ...overrides })) {
    if (value !== undefined && value !== "" && !(key === "sort" && value === "rating") && !(key === "page" && value === 1)) {
      merged[key] = String(value);
    }
  }
  const search = new URLSearchParams(merged).toString();
  return search ? `/trainers?${search}` : "/trainers";
}

export default async function TrainersPage({ searchParams }: Props) {
  const sp = await searchParams;
  const params = parseTrainerSearch(withBahtConversion(sp));

  const [result, specialtyRows] = await Promise.all([
    listTrainers(params),
    db
      .select({ id: specialtiesTable.id, nameTh: specialtiesTable.nameTh })
      .from(specialtiesTable)
      .where(eq(specialtiesTable.isActive, true)),
  ]);
  const { items, total, page, totalPages } = result;

  const quickPills = [
    { label: "ทั้งหมด", query: buildQuery(params, { verified: undefined, minRating: undefined, specialty: undefined }) },
    { label: "🛡️ ยืนยันแล้ว", query: buildQuery(params, { verified: "1" }), active: params.verified === "1" },
    { label: "⭐ 4.5+ ขึ้นไป", query: buildQuery(params, { minRating: 4.5 }), active: params.minRating === 4.5 },
    { label: "💰 ไม่เกิน 1,000฿", query: buildQuery(params, { maxPrice: 100000 }), active: params.maxPrice === 100000 },
  ];

  return (
    <Container className="py-6 sm:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          ค้นหาเทรนเนอร์
        </h1>
        <p className="text-sm text-ink-muted" aria-live="polite">
          พบ {total.toLocaleString("th-TH")} เทรนเนอร์ที่พร้อมดูแลคุณ
        </p>
      </div>

      {/* Quick Filter Pills (Horizontal Scroll on Mobile) */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {quickPills.map((pill) => (
          <Link
            key={pill.label}
            href={pill.query}
            className={`inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              pill.active
                ? "bg-brand text-white shadow-xs"
                : "border border-line bg-background text-ink hover:border-brand/40 hover:bg-brand-tint-soft"
            }`}
          >
            {pill.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Mobile filter drawer trigger */}
        <MobileFilterDrawer specialties={specialtyRows} params={params} />

        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-line bg-background p-5 shadow-xs">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-muted">
              ตัวกรอง
            </h2>
            <TrainerFilters specialties={specialtyRows} params={params} />
          </div>
        </aside>

        <section aria-label="ผลการค้นหา">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface-muted p-10 text-center">
              <p className="font-medium text-ink">
                ไม่พบเทรนเนอร์ที่ตรงกับเงื่อนไข
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                ลองปรับตัวกรอง หรือค้นหาด้วยคำอื่น
              </p>
              <Link
                href="/trainers"
                className="mt-4 inline-block text-sm font-medium text-brand underline hover:text-brand-bright"
              >
                ล้างตัวกรองทั้งหมด
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
              {items.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="แบ่งหน้า"
              className="mt-10 flex items-center justify-between"
            >
              {page > 1 ? (
                <Link
                  href={buildQuery(params, { page: page - 1 })}
                  className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  ← ก่อนหน้า
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-ink-muted">
                หน้า {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={buildQuery(params, { page: page + 1 })}
                  className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  ถัดไป →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>
      </div>
    </Container>
  );
}
