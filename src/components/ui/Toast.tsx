import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { useToastStore, type ToastItem } from "./toastStore";

const icons = { success: CircleCheck, error: CircleAlert, info: Info };
const toneClasses = {
  success: "text-success",
  error: "text-danger",
  info: "text-info",
};

const AUTO_DISMISS_MS = 4500;

function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const Icon = icons[item.tone];

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(item.id), AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, item.id]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={spring.soft}
      role={item.tone === "error" ? "alert" : "status"}
      className="pointer-events-auto flex w-[min(92vw,380px)] items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-float"
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", toneClasses[item.tone])} aria-hidden="true" />
      <p className="flex-1 text-sm leading-snug text-ink">{item.message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => dismiss(item.id)}
        className="grid size-6 place-items-center rounded-full text-text hover:bg-sand-muted hover:text-ink"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </motion.li>
  );
}

/** Mount once near the root. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <ol
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[9500] flex flex-col items-end gap-2 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </ol>
  );
}
