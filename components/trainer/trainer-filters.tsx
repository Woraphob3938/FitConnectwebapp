import Link from "next/link";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Label from "@/components/ui/label";
import type { TrainerSearch } from "@/lib/validations/trainer-search";

const selectClasses =
  "h-11 w-full rounded-lg border border-line bg-background px-3 text-base text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand";

interface TrainerFiltersProps {
  specialties: { id: number; nameTh: string }[];
  params: TrainerSearch;
  onApplied?: () => void;
}

/** Stateless GET filter form — rendered twice (mobile drawer + desktop sidebar). */
export default function TrainerFilters({
  specialties,
  params,
  onApplied,
}: TrainerFiltersProps) {
  const hasFilters =
    Boolean(
      params.q ||
        params.city ||
        params.specialty ||
        params.minPrice ||
        params.maxPrice ||
        params.minRating ||
        params.verified,
    );

  return (
    <form action="/trainers" method="get" onSubmit={onApplied} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="f-q">ค้นหา</Label>
        <Input
          id="f-q"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="ชื่อ หรือจุดเด่นของเทรนเนอร์"
          maxLength={80}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="f-specialty">ความเชี่ยวชาญ</Label>
        <select
          id="f-specialty"
          name="specialty"
          defaultValue={params.specialty ?? ""}
          className={selectClasses}
        >
          <option value="">ทั้งหมด</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameTh}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="f-city">เมือง</Label>
        <Input
          id="f-city"
          name="city"
          defaultValue={params.city ?? ""}
          placeholder="เช่น กรุงเทพฯ"
          maxLength={60}
        />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-ink">
          ราคาต่อชั่วโมง (บาท)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <Input
            id="f-min"
            name="minPrice"
            type="number"
            min={0}
            step={50}
            placeholder="ต่ำสุด"
            aria-label="ราคาต่ำสุด (บาท)"
            defaultValue={
              params.minPrice !== undefined ? String(params.minPrice / 100) : ""
            }
          />
          <Input
            id="f-max"
            name="maxPrice"
            type="number"
            min={0}
            step={50}
            placeholder="สูงสุด"
            aria-label="ราคาสูงสุด (บาท)"
            defaultValue={
              params.maxPrice !== undefined ? String(params.maxPrice / 100) : ""
            }
          />
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="f-rating">คะแนนขั้นต่ำ</Label>
        <select
          id="f-rating"
          name="minRating"
          defaultValue={params.minRating ?? ""}
          className={selectClasses}
        >
          <option value="">ทั้งหมด</option>
          <option value="4">★★★★ ขึ้นไป</option>
          <option value="4.5">★★★★½ ขึ้นไป</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="verified"
          value="1"
          defaultChecked={params.verified === "1"}
          className="size-4 accent-[#15803d]"
        />
        เฉพาะเทรนเนอร์ที่ยืนยันแล้ว
      </label>

      <div className="space-y-1.5">
        <Label htmlFor="f-sort">เรียงลำดับ</Label>
        <select
          id="f-sort"
          name="sort"
          defaultValue={params.sort}
          className={selectClasses}
        >
          <option value="rating">คะแนนสูงสุด</option>
          <option value="price_asc">ราคาต่ำ → สูง</option>
          <option value="price_desc">ราคาสูง → ต่ำ</option>
          <option value="newest">ใหม่ที่สุด</option>
        </select>
      </div>

      <Button type="submit" className="w-full">
        ใช้ตัวกรอง
      </Button>
      {hasFilters && (
        <Link
          href="/trainers"
          className="block text-center text-sm text-ink-muted underline hover:text-brand"
        >
          ล้างตัวกรองทั้งหมด
        </Link>
      )}
    </form>
  );
}
