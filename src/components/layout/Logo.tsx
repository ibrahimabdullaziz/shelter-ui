import { House } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

interface LogoProps {
  /** `light` for dark backgrounds (footer, photos). */
  tone?: "dark" | "light";
  /** Only the wordmark, no icon (footer). */
  wordmarkOnly?: boolean;
  className?: string;
}

export function Logo({ tone = "dark", wordmarkOnly = false, className }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="Shelter home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      {!wordmarkOnly && (
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-br from-[#d4694f] to-primary-strong text-white shadow-primary transition-transform duration-300 ease-out-soft group-hover:-rotate-6 group-hover:scale-105"
        >
          <House className="size-[18px]" strokeWidth={2} />
        </span>
      )}
      <span
        className={cn(
          "font-display text-[22px] font-semibold tracking-tight",
          tone === "dark" ? "text-ink" : "text-white",
        )}
      >
        Shelter
      </span>
    </Link>
  );
}
