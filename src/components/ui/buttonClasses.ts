import { cn } from "../../lib/cn";

/**
 * `secondary`, `quiet`, `small`, `medium` and `large` are the names the
 * pages that haven't been migrated yet use; they map onto the new design.
 */
export type ButtonVariant =
  | "primary"
  | "outline"
  | "ghost"
  | "dark"
  | "danger"
  | "secondary"
  | "quiet";
export type ButtonSize = "sm" | "md" | "lg" | "small" | "medium" | "large";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap select-none " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-soft " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 " +
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white shadow-primary hover:bg-primary-strong hover:shadow-primary-lg hover:-translate-y-px",
  outline:
    "border border-border-strong bg-surface text-ink hover:border-ink hover:bg-canvas",
  ghost: "text-primary-strong hover:bg-primary-soft/60",
  dark: "bg-ink text-white hover:bg-ink/90",
  danger:
    "border border-danger/30 bg-surface text-danger hover:border-danger hover:bg-danger-soft",
  secondary: "",
  quiet: "",
};
variants.secondary = variants.outline;
variants.quiet = variants.ghost;

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-[15px]",
  small: "",
  medium: "",
  large: "",
};
sizes.small = sizes.sm;
sizes.medium = sizes.md;
sizes.large = sizes.lg;

export function buttonClasses({
  variant = "outline",
  size = "md",
  block,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
}) {
  return cn(base, variants[variant], sizes[size], block && "w-full", className);
}
