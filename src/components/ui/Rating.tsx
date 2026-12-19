import { Star } from "lucide-react";
import { cn } from "../../lib/cn";

/** "★ 4.97": compact rating with an optional review count. */
export function Rating({
  value,
  count,
  className,
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[13px]", className)}>
      <Star className="size-3.5 fill-star text-star" aria-hidden="true" />
      <span className="font-semibold text-ink">{value.toFixed(2)}</span>
      {count !== undefined && (
        <span className="text-text">
          · {count} {count === 1 ? "review" : "reviews"}
        </span>
      )}
      <span className="sr-only">out of 5</span>
    </span>
  );
}

/** Row of five stars, filled up to `value`. */
export function Stars({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex gap-0.5", className)}
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "size-3.5",
            index < Math.round(value)
              ? "fill-star text-star"
              : "fill-sand-muted text-sand-muted",
          )}
        />
      ))}
    </span>
  );
}
