import { Star } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ease } from "../../lib/motion";
import { FrozenOutlet } from "../layout/AnimatedOutlet";
import { Logo } from "../layout/Logo";

interface Panel {
  image: string;
  quote: string;
  author: string;
}

const panels: Record<string, Panel> = {
  "/login": {
    image: "/images/auth-login.webp",
    quote: "The cabin felt like a hug after a long year. Booking took two minutes.",
    author: "Nour A. — stayed in Ain Draham",
  },
  "/register": {
    image: "/images/auth-register.webp",
    quote: "We found our favorite little apartment by the sea. We go back every spring.",
    author: "Karim & Leila — stayed in La Marsa",
  },
};

/**
 * The pathname this layout was shown for. While the whole layout is leaving
 * (say, Sign up → Verify email) it keeps the old one, so the photo and form
 * don't swap mid-exit.
 */
function useSettledPathname() {
  const live = useLocation().pathname;
  const isPresent = useIsPresent();
  const [settled, setSettled] = useState(live);

  if (isPresent && settled !== live) setSettled(live);
  return isPresent ? live : settled;
}

/**
 * Log in and Sign up: a photo with a guest quote on the left, the form on the
 * right. Moving between the two cross-fades the photo and slides only the form.
 * Below 900px the photo is hidden.
 */
export function AuthSplitLayout() {
  const pathname = useSettledPathname();
  const panel = panels[pathname] ?? panels["/login"];

  return (
    <main className="grid min-h-dvh bg-canvas min-[900px]:grid-cols-[minmax(0,44%)_minmax(0,1fr)] min-[900px]:gap-6 min-[900px]:p-6">
      <aside
        aria-label="What guests say"
        className="relative hidden overflow-hidden rounded-hero bg-sand min-[900px]:sticky min-[900px]:top-6 min-[900px]:block min-[900px]:h-[calc(100dvh-3rem)]"
      >
        <AnimatePresence initial={false}>
          <motion.figure
            key={pathname}
            className="absolute inset-0 m-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: ease.inOut }}
          >
            <motion.img
              src={panel.image}
              alt=""
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: ease.out }}
              className="size-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent"
            />
            <motion.figcaption
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5, ease: ease.out } }}
              // Clear the old quote fast so the two never overlap mid cross-fade.
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="absolute inset-x-6 bottom-6 rounded-card border border-white/20 bg-ink/30 p-6 text-white backdrop-blur-md xl:inset-x-10 xl:bottom-10"
            >
              <span className="flex gap-0.5" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} className="size-3.5 fill-star text-star" aria-hidden="true" />
                ))}
              </span>
              <blockquote className="mt-3 font-display text-[22px] leading-snug text-pretty">
                “{panel.quote}”
              </blockquote>
              <p className="mt-3 text-xs font-medium text-white/85">{panel.author}</p>
            </motion.figcaption>
          </motion.figure>
        </AnimatePresence>
      </aside>

      <section className="flex flex-col px-5 py-8 sm:px-10">
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center">
          <Logo className="mb-8 self-start" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, transition: { duration: 0.35, ease: ease.out } }}
              exit={{ opacity: 0, x: -16, transition: { duration: 0.15, ease: ease.inOut } }}
            >
              <FrozenOutlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}

/** Serif title and subtitle at the top of an auth form. */
export function AuthHeading({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="text-[34px] leading-[1.1] text-ink sm:text-[40px]">{title}</h1>
      <p className="mt-2 text-[15px] text-text">{subtitle}</p>
    </header>
  );
}
