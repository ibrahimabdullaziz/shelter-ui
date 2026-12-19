import { AnimatePresence, motion } from "motion/react";
import { useLocation } from "react-router-dom";
import { FrozenOutlet } from "../components/layout/AnimatedOutlet";
import { NavTabs } from "../components/ui/Tabs";
import { ButtonLink } from "../components/ui/Button";
import { ease } from "../lib/motion";

const hostNavigation = [
  { to: "/host", label: "Overview", end: true },
  { to: "/host/units", label: "My units", end: false },
  { to: "/host/bookings", label: "Bookings", end: false },
];

export default function HostDashboard() {
  const { pathname } = useLocation();

  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Host</p>
          <h1 className="mt-2 text-[34px] leading-tight text-ink sm:text-[42px]">Your places</h1>
        </div>
        <ButtonLink to="/units" variant="outline" size="sm">
          Browse stays
        </ButtonLink>
      </header>

      <NavTabs groupId="host-tabs" label="Host dashboard" items={hostNavigation} className="mb-8" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname.startsWith("/host/") ? pathname : "/host"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          <FrozenOutlet />
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
