import { cn } from "@/lib/utils";

export interface RatingStarsProps {
  value: number | null;
  count?: number;
  className?: string;
}

export default function RatingStars({
  value,
  count,
  className,
}: RatingStarsProps) {
  if (value === null || (count !== undefined && count === 0)) {
    return (
      <span className={cn("text-xs text-ink-muted", className)}>
        ยังไม่มีรีวิว
      </span>
    );
  }

  const filled = Math.round(value);
  return (
    <span
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`คะแนน ${value.toFixed(1)} จาก 5${
        count !== undefined ? ` จาก ${count} รีวิว` : ""
      }`}
    >
      <span aria-hidden="true" className="text-sm leading-none text-warning">
        <span>{"★".repeat(filled)}</span>
        <span className="text-line">{"★".repeat(5 - filled)}</span>
      </span>
      <span className="text-xs font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-xs text-ink-muted">({count})</span>
      )}
    </span>
  );
}
