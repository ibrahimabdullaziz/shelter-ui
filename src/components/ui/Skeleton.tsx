import { cn } from "../../lib/cn";

/** Sand-colored placeholder with a soft shimmer. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-shimmer rounded-input bg-[length:200%_100%]",
        "bg-[linear-gradient(90deg,var(--color-sand-muted)_25%,var(--color-sand)_45%,var(--color-sand-muted)_65%)]",
        className,
      )}
    />
  );
}
