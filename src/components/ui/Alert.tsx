import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { ease } from "../../lib/motion";

type AlertTone = "danger" | "success" | "info";

const toneStyles: Record<AlertTone, string> = {
  danger: "border-danger/20 bg-danger-soft text-danger",
  success: "border-success/20 bg-success-soft text-success",
  info: "border-info/20 bg-info-soft text-info",
};

const toneIcon = { danger: AlertCircle, success: CheckCircle2, info: Info };

interface AlertProps {
  tone?: AlertTone;
  /** Nothing is shown while this is empty; it grows in and out when it changes. */
  children?: ReactNode;
  className?: string;
}

/** A banner for form-level messages. Errors are announced right away. */
export function Alert({ tone = "danger", children, className }: AlertProps) {
  const Icon = toneIcon[tone];

  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.div
          key={tone}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: ease.out }}
          className="overflow-hidden"
        >
          <div
            role={tone === "danger" ? "alert" : "status"}
            className={cn(
              "flex items-start gap-2.5 rounded-input border px-3.5 py-3 text-[13px] leading-snug",
              toneStyles[tone],
              className,
            )}
          >
            <Icon className="mt-px size-4 shrink-0" aria-hidden="true" />
            <div>{children}</div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
