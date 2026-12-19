import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

interface TagProps {
  children: ReactNode;
  icon?: ReactNode;
  /** `soft`: terracotta tint ("Villa"). `photo`: white label on top of an image. */
  variant?: "soft" | "photo";
  className?: string;
}

export function Tag({ children, icon, variant = "soft", className }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill font-medium",
        variant === "soft"
          ? "h-6 bg-primary-soft px-2.5 text-xs text-primary-strong"
          : "h-6 bg-white/95 px-2.5 text-[11px] text-ink shadow-sm",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
