import { Check } from "lucide-react";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  /** A second, quieter line under the label. */
  description?: ReactNode;
  /** Draws the whole row as a bordered card that highlights when checked. */
  card?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** A native checkbox (so forms and screen readers just work) with a custom box. */
export function Checkbox({
  label,
  description,
  card = false,
  className,
  ref,
  ...props
}: CheckboxProps) {
  return (
    <label
      className={cn(
        "group/checkbox relative flex cursor-pointer items-start gap-2.5 text-[13px] text-text select-none",
        card &&
          "rounded-card border border-border-strong bg-surface p-3.5 transition-[border-color,background-color,box-shadow] duration-200 hover:border-text/40 has-[:checked]:border-primary has-[:checked]:bg-primary-soft/40 has-[:focus-visible]:shadow-[0_0_0_3px_var(--color-primary-soft)]",
        className,
      )}
    >
      <input ref={ref} type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className={cn(
          "mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-border-strong bg-surface text-white",
          "transition-[background-color,border-color,transform] duration-200 ease-out-soft",
          "group-hover/checkbox:border-text/50 group-active/checkbox:scale-90",
          "peer-checked:border-primary peer-checked:bg-primary",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary",
          "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
          "[&>svg]:scale-50 [&>svg]:opacity-0 [&>svg]:transition-[transform,opacity] [&>svg]:duration-200 peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100",
        )}
      >
        <Check className="size-3" strokeWidth={3.5} />
      </span>
      <span className="grid gap-0.5">
        <span className={cn(card && "font-semibold text-ink")}>{label}</span>
        {description && <span className="text-xs text-text">{description}</span>}
      </span>
    </label>
  );
}
