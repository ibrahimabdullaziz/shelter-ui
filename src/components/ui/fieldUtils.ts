import { useId } from "react";

/** A unique id for a control; its error and hint ids derive from it. */
export function useFieldId(prefix = "field") {
  return `${prefix}-${useId().replace(/:/g, "")}`;
}

/* ── Shared control styling ──────────────────────────────────────── */

export const controlClasses =
  "w-full rounded-input border border-border-strong bg-surface text-sm text-ink placeholder:text-muted " +
  "transition-[border-color,box-shadow] duration-200 ease-out-soft " +
  "hover:border-text/50 focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-soft)] focus:outline-none " +
  "aria-[invalid=true]:border-primary aria-[invalid=true]:shadow-[0_0_0_3px_var(--color-danger-soft)] " +
  "disabled:cursor-not-allowed disabled:bg-sand-muted/50";

/** aria props that link a control to its Field's error or hint. */
export function describedBy(id: string, error?: string, hasHint?: boolean) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error
      ? `${id}-error`
      : hasHint
        ? `${id}-hint`
        : undefined,
  } as const;
}
