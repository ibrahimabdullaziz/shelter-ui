import { motion } from "motion/react";
import type { ReactNode } from "react";
import { ease } from "../../lib/motion";
import { Logo } from "../layout/Logo";

interface StatusPageProps {
  /** Small label above the title, such as "404". */
  code: string;
  title: string;
  description: ReactNode;
  /** Buttons or links, shown in a row. */
  children?: ReactNode;
  /** Outside the site shell (no navbar above), so show the logo and clear room for it. */
  standalone?: boolean;
}

/** A centered message for errors and missing pages, in the same card style as auth. */
export function StatusPage({ code, title, description, children, standalone = false }: StatusPageProps) {
  return (
    <main
      className={`relative grid place-items-center overflow-hidden bg-canvas px-5 pb-16 ${
        standalone ? "min-h-dvh pt-24" : "min-h-[70dvh] pt-16"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_42%,var(--color-primary-soft),transparent)] opacity-80"
      />
      {standalone && <Logo className="absolute top-6 left-5 sm:left-10" />}
      <motion.section
        role="alert"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: ease.out } }}
        className="relative w-full max-w-[460px] rounded-hero border border-border bg-surface px-7 py-10 text-center shadow-float sm:px-10"
      >
        <p className="font-display text-[56px] leading-none text-primary">{code}</p>
        <h1 className="mt-4 text-[30px] leading-tight text-ink sm:text-[34px]">{title}</h1>
        <div className="mx-auto mt-3 max-w-[340px] text-sm leading-relaxed text-text">{description}</div>
        {children && <div className="mt-7 flex flex-wrap justify-center gap-2.5">{children}</div>}
      </motion.section>
    </main>
  );
}
