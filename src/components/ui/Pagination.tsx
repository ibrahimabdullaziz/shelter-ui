import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { pageWindow } from "../../lib/pageWindow";


interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  label?: string;
}

const itemClasses =
  "relative isolate grid size-10 place-items-center rounded-full text-sm font-medium transition-colors duration-200 disabled:opacity-40";

export function Pagination({
  page,
  totalPages,
  onChange,
  disabled = false,
  label = "Pages",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={label} className="flex items-center justify-center gap-1">
      <button
        type="button"
        aria-label="Previous page"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
        className={cn(itemClasses, "border border-border-strong bg-surface hover:border-ink")}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      {pageWindow(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="w-6 text-center text-text" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            disabled={disabled}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            onClick={() => onChange(item)}
            className={cn(itemClasses, item === page ? "text-white" : "text-ink hover:bg-sand")}
          >
            {item === page && (
              <motion.span
                layoutId="pagination-current"
                className="absolute inset-0 z-0 rounded-full bg-ink"
                transition={spring.snappy}
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{item}</span>
          </button>
        ),
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={cn(itemClasses, "border border-border-strong bg-surface hover:border-ink")}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
