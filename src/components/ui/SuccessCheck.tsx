import { motion } from "motion/react";
import { cn } from "../../lib/cn";
import { ease, spring } from "../../lib/motion";

/** An olive circle that pops in, then draws its checkmark. Decorative. */
export function SuccessCheck({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={spring.pop}
      className={cn(
        "grid size-16 place-items-center rounded-full bg-success-soft text-olive",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-8" fill="none">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.2, duration: 0.45, ease: ease.out }}
        />
      </svg>
    </motion.span>
  );
}
