import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type StatusBadgeTone =
  | "positive"
  | "warning"
  | "negative"
  | "info"
  | "neutral";

const tones: Record<StatusBadgeTone, string> = {
  positive: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  negative: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-sand-muted text-text",
};

interface StatusBadgeProps {
  children: ReactNode;
  tone: StatusBadgeTone;
  className?: string;
}

/** Soft pill with a colored dot. Cross-fades when the status changes. */
export function StatusBadge({ children, tone, className }: StatusBadgeProps) {
  return (
    <span className={cn("inline-grid", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={tone + String(children)}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "col-start-1 row-start-1 inline-flex h-6 items-center gap-1.5 rounded-pill px-2.5 text-xs font-medium",
            tones[tone],
          )}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
