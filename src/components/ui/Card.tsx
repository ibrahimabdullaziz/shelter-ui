import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  elevated?: boolean;
}

export function Card({
  padded = true,
  elevated = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        "rounded-card border border-border bg-surface",
        elevated ? "shadow-float" : "shadow-card",
        padded && "p-5 sm:p-6",
        className,
      )}
    />
  );
}
