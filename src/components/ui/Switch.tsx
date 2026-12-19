import { motion } from "motion/react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

/** An on/off toggle with an accessible name, for things like "Listed" or "Active". */
export function Switch({ checked, onChange, label, disabled, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-pill p-0.5 transition-colors duration-200",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-olive" : "bg-border-strong",
        className,
      )}
    >
      <motion.span
        layout
        transition={spring.snappy}
        className={cn("block size-5 rounded-full bg-white shadow-card", checked && "ml-auto")}
      />
    </button>
  );
}
