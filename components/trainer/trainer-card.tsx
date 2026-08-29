import Link from "next/link";
import Badge from "@/components/ui/badge";
import RatingStars from "@/components/trainer/rating-stars";
import { formatThb } from "@/lib/format";
import type { TrainerListItem } from "@/lib/db/queries/trainers";

/** Discovery-grid trainer card (mobile-first, token-only colors). */
export default function TrainerCard({ trainer }: { trainer: TrainerListItem }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-line bg-background shadow-xs transition-all hover:shadow-md hover:border-brand/40">
      <Link
        href={`/trainers/${trainer.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-brand-tint relative">
          {trainer.imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element -- arbitrary remote trainer media */
            <img
              src={trainer.imageUrl}
              alt={`ภาพของ ${trainer.displayName}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full items-center justify-center text-3xl sm:text-4xl font-bold text-brand/30"
            >
              {trainer.displayName.charAt(0)}
            </div>
          )}
          {trainer.verified && (
            <div className="absolute top-2 right-2 sm:hidden">
              <span className="inline-flex items-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                ✓ ยืนยัน
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1.5 p-2.5 sm:space-y-2 sm:p-4">
          <div className="flex items-start justify-between gap-1.5">
            <h3 className="line-clamp-1 text-xs font-semibold text-ink sm:text-base">
              {trainer.displayName}
            </h3>
            {trainer.verified && (
              <Badge variant="tint" className="hidden sm:inline-flex shrink-0 text-xs">
                ยืนยันแล้ว
              </Badge>
            )}
          </div>

          <p className="line-clamp-1 sm:line-clamp-2 min-h-0 sm:min-h-10 text-[11px] leading-tight text-ink-muted sm:text-sm sm:leading-normal">
            {trainer.headline}
          </p>

          {trainer.specialties.length > 0 && (
            <ul className="flex flex-wrap gap-1 sm:gap-1.5" aria-label="ความเชี่ยวชาญ">
              {trainer.specialties.slice(0, 2).map((s) => (
                <li
                  key={s.id}
                  className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] text-ink-muted sm:px-2 sm:text-xs"
                >
                  {s.nameTh}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-0.5 pt-0.5 sm:flex-row sm:items-center sm:justify-between sm:pt-1">
            <div className="scale-90 origin-left sm:scale-100">
              <RatingStars
                value={trainer.ratingAvg === null ? null : Number(trainer.ratingAvg)}
                count={trainer.reviewCount}
              />
            </div>
            <span className="text-[10px] text-ink-muted sm:text-xs">
              📍 {trainer.city}
            </span>
          </div>

          <div className="border-t border-line pt-1.5 sm:pt-2 text-right">
            <span className="text-sm sm:text-lg font-bold text-brand">
              {formatThb(trainer.hourlyRate)}
            </span>
            <span className="text-[10px] sm:text-xs text-ink-muted"> /ชม.</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
