import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { fadeUp } from "../../lib/motion";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      role="status"
      variants={fadeUp}
      initial="initial"
      animate="animate"
      className={cn(
        "grid justify-items-center gap-4 rounded-hero border border-dashed border-border-strong bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary [&>svg]:size-6"
      >
        {icon}
      </span>
      <div className="grid max-w-sm gap-1">
        <p className="font-display text-xl text-ink">{title}</p>
        <p className="text-sm leading-relaxed text-text">{description}</p>
      </div>
      {action}
    </motion.div>
  );
}
