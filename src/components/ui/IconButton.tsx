import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: the button has no visible text. */
  label: string;
  children: ReactNode;
  size?: "sm" | "md";
  variant?: "outline" | "glass";
}

/** Round icon-only button (close, bell, heart on photos, gallery arrows). */
export function IconButton({
  label,
  children,
  size = "md",
  variant = "outline",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      title={props.title ?? label}
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full text-ink transition-[background-color,border-color,transform,box-shadow] duration-200 ease-out-soft active:scale-90 disabled:opacity-50",
        size === "md" ? "size-10" : "size-8",
        variant === "outline"
          ? "border border-border-strong bg-surface hover:border-ink"
          : "bg-white/90 shadow-card backdrop-blur hover:bg-white hover:scale-105",
        className,
      )}
    >
      {children}
    </button>
  );
}
