import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { useMediaQuery } from "../../hooks/useMediaQuery";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  size?: "default" | "large" | "fullscreen";
  /** Accessible name, used when there's no visible `title`. */
  label?: string;
  /** Visible heading at the top of the dialog. */
  title?: ReactNode;
  /** Pinned row at the bottom (e.g. Cancel / Apply). */
  footer?: ReactNode;
  /** On phones, slide up from the bottom edge instead of popping in the middle. */
  sheet?: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const widths = {
  default: "w-[min(100%,560px)]",
  large: "w-[min(100%,960px)]",
  fullscreen: "w-full h-[90vh]",
};

export function Modal({
  isOpen,
  onClose,
  children,
  size = "default",
  label = "Dialog",
  title,
  footer,
  sheet = false,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const isPhone = useMediaQuery("(max-width: 639px)");
  const sheetMotion = sheet && isPhone;
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const returnFocusTo = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog once it has rendered.
    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current;
      const first = panel?.querySelector<HTMLElement>("[autofocus]") ??
        panel?.querySelector<HTMLElement>(FOCUSABLE);
      (first ?? panel)?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      // Keep Tab inside the dialog.
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocusTo?.focus?.();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={cn(
            "fixed inset-0 z-[9000] grid place-items-center bg-ink/55 p-4 backdrop-blur-sm sm:p-6",
            sheet && "max-sm:place-items-end max-sm:p-0",
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : label}
            tabIndex={-1}
            className={cn(
              "modal-content relative flex max-h-[90vh] flex-col overflow-hidden rounded-hero border border-border bg-surface shadow-float focus:outline-none",
              `modal-content--${size}`,
              widths[size],
              sheet && "max-sm:w-full max-sm:rounded-b-none",
            )}
            initial={sheetMotion ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 24 }}
            animate={sheetMotion ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={sheetMotion ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 16 }}
            transition={spring.soft}
            onClick={(event) => event.stopPropagation()}
          >
            {title ? (
              <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
                <h2 className="text-xl text-ink">{title}</h2>
                <CloseButton onClose={onClose} />
              </header>
            ) : (
              <CloseButton onClose={onClose} floating />
            )}
            <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
            {footer && (
              <footer className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CloseButton({ onClose, floating }: { onClose: () => void; floating?: boolean }) {
  return (
    <button
      type="button"
      aria-label="Close dialog"
      onClick={onClose}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-text transition-[color,border-color,transform] duration-200 hover:rotate-90 hover:border-ink hover:text-ink",
        floating && "absolute top-3.5 right-3.5 z-10",
      )}
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}
