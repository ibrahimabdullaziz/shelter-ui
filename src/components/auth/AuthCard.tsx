import { ChevronLeft } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ease } from "../../lib/motion";
import { Logo } from "../layout/Logo";
import { AutoHeight } from "../ui/AutoHeight";

interface AuthCardPageProps {
  children: ReactNode;
  /** Shown under the card. Defaults to "Back to log in". */
  footer?: ReactNode;
  /** Inside the site shell (navbar above), so no logo or extra top room. */
  inShell?: boolean;
}

/**
 * Verify email, Forgot password and Reset password: one centered card on a
 * warm glow. The card's height animates when its step changes.
 */
export function AuthCardPage({ children, footer, inShell = false }: AuthCardPageProps) {
  return (
    <main
      className={`relative grid place-items-center overflow-hidden bg-canvas px-4 pb-12 ${
        inShell ? "pt-12" : "min-h-dvh pt-24"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_42%,var(--color-primary-soft),transparent)] opacity-80"
      />
      {!inShell && <Logo className="absolute top-6 left-5 sm:left-10" />}

      <div className="relative w-full max-w-[440px]">
        <motion.section
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: ease.out }}
          className="rounded-hero border border-border bg-surface px-6 py-9 shadow-float sm:px-10 sm:py-10"
        >
          <AutoHeight>{children}</AutoHeight>
        </motion.section>

        <div className="mt-6 text-center">
          {footer ?? (
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-text transition-colors hover:text-ink"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Back to log in
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

interface AuthCardHeaderProps {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
}

/** Icon bubble, serif title and a short explanation, centered. */
export function AuthCardHeader({ icon, title, children }: AuthCardHeaderProps) {
  return (
    <header className="mb-7 grid justify-items-center text-center">
      {icon}
      <h1 className="mt-5 text-[30px] leading-tight text-ink sm:text-[34px]">{title}</h1>
      {children && <div className="mt-2 text-sm leading-relaxed text-text">{children}</div>}
    </header>
  );
}

/** The soft terracotta circle that holds a step's icon. */
export function AuthIcon({ children }: { children: ReactNode }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 }}
      className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary [&>svg]:size-7"
    >
      {children}
    </motion.span>
  );
}

/** One step of a card (the form, then the success message); key it by step. */
export function AuthStep(props: HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
      {...props}
    />
  );
}
