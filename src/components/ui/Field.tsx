import { AnimatePresence, motion } from "motion/react";
import {
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";
import { controlClasses } from "./fieldUtils";

/* ── Field: label + control + hint/error ─────────────────────────── */

interface FieldProps {
  label: ReactNode;
  /** Pass the same id to the control (see `useFieldId`). */
  htmlFor: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}


export function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      {children}
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={`${htmlFor}-error`}
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="text-xs text-danger"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.div
            key="hint"
            id={`${htmlFor}-hint`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-xs text-text"
          >
            {hint}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}


/* ── Input ───────────────────────────────────────────────────────── */

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ icon, trailing, className, ref, ...props }: InputProps) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text [&>svg]:size-4">
          {icon}
        </span>
      )}
      <input
        ref={ref}
        {...props}
        className={cn(
          controlClasses,
          "h-11",
          icon ? "pl-10" : "pl-3.5",
          trailing ? "pr-11" : "pr-3.5",
          className,
        )}
      />
      {trailing && (
        <span className="absolute top-1/2 right-1.5 -translate-y-1/2">
          {trailing}
        </span>
      )}
    </div>
  );
}

/* ── Select ──────────────────────────────────────────────────────── */

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  icon?: ReactNode;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({ icon, className, children, ref, ...props }: SelectProps) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text [&>svg]:size-4">
          {icon}
        </span>
      )}
      <select
        ref={ref}
        {...props}
        className={cn(
          controlClasses,
          "h-11 appearance-none pr-10",
          icon ? "pl-10" : "pl-3.5",
          className,
        )}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-text"
      />
    </div>
  );
}

/* ── Textarea ────────────────────────────────────────────────────── */

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ className, ref, ...props }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      {...props}
      className={cn(controlClasses, "min-h-28 px-3.5 py-3 leading-relaxed", className)}
    />
  );
}
