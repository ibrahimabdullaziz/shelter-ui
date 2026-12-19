import { motion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: ReactNode;
  /**
   * Chips in one group share this id; the dark "active" pill then slides
   * from the old chip to the new one.
   */
  layoutGroupId?: string;
}

export function Chip({
  active = false,
  icon,
  layoutGroupId,
  className,
  children,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      {...props}
      type={type}
      aria-pressed={active}
      className={cn(
        "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-pill border px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-200",
        active
          ? "border-ink text-white"
          : "border-border-strong bg-surface text-ink hover:border-ink",
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutGroupId ? `${layoutGroupId}-active` : undefined}
          className="absolute inset-0 z-0 rounded-pill bg-ink"
          transition={spring.snappy}
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {icon}
        {children}
      </span>
    </button>
  );
}
