import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import Container from "@/components/ui/container";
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

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        ค้นหาเทรนเนอร์
      </h1>
      <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
        พบ {total.toLocaleString("th-TH")} เทรนเนอร์
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Mobile filters */}
        <details className="lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink">
            ตัวกรอง
            <span aria-hidden="true">▾</span>
          </summary>
          <div className="mt-3 rounded-xl border border-line p-4">
            <TrainerFilters specialties={specialtyRows} params={params} />
          </div>
        </details>

        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-xl border border-line bg-background p-5">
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
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
