import Link from "next/link";
import Badge from "@/components/ui/badge";
import RatingStars from "@/components/trainer/rating-stars";
import { formatThb } from "@/lib/format";
import type { TrainerListItem } from "@/lib/db/queries/trainers";

/** Discovery-grid trainer card (mobile-first, token-only colors). */
export default function TrainerCard({ trainer }: { trainer: TrainerListItem }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-line bg-background shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={`/trainers/${trainer.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-brand-tint">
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
              className="flex h-full items-center justify-center text-4xl font-bold text-brand/30"
            >
              {trainer.displayName.charAt(0)}
            </div>
          )}
        </div>

        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-semibold text-ink">
              {trainer.displayName}
            </h3>
            {trainer.verified && (
              <Badge variant="tint" className="shrink-0">
                ยืนยันแล้ว
              </Badge>
            )}
          </div>

          <p className="line-clamp-2 min-h-10 text-sm text-ink-muted">
            {trainer.headline}
          </p>

          {trainer.specialties.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="ความเชี่ยวชาญ">
              {trainer.specialties.slice(0, 3).map((s) => (
                <li
                  key={s.id}
                  className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-ink-muted"
                >
                  {s.nameTh}
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-between pt-1">
            <RatingStars value={trainer.ratingAvg === null ? null : Number(trainer.ratingAvg)} count={trainer.reviewCount} />
            <span className="text-xs text-ink-muted">
              📍 {trainer.city}
            </span>
          </div>

          <div className="border-t border-line pt-2 text-right">
            <span className="text-lg font-bold text-brand">
              {formatThb(trainer.hourlyRate)}
            </span>
            <span className="text-xs text-ink-muted"> /ชั่วโมง</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
