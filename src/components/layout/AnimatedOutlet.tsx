import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { fadeUp } from "../../lib/motion";

/**
 * Renders the live outlet while mounted, and keeps the last one once the page
 * starts leaving, so it animates out with its own content instead of the next
 * route's. Nested routes (like the host tabs) keep updating while present.
 */
function FrozenOutlet() {
  const outlet = useOutlet();
  const location = useLocation();
  const isPresent = useIsPresent();
  const [snapshot, setSnapshot] = useState({ location, outlet });

  // Take a new snapshot on each navigation, but only while this copy is the live one.
  if (isPresent && snapshot.location !== location) {
    setSnapshot({ location, outlet });
  }

  return isPresent ? outlet : snapshot.outlet;
}

/** Host dashboard tabs animate inside the dashboard, not as whole pages. */
function routeGroup(pathname: string) {
  return pathname.startsWith("/host") ? "/host" : pathname;
}

interface AnimatedOutletProps {
  className?: string;
  /** Group key: routes that share a key don't animate between each other. */
  routeKey?: string;
}

export function AnimatedOutlet({ className, routeKey }: AnimatedOutletProps) {
  const { pathname } = useLocation();
  const key = routeKey ?? routeGroup(pathname);

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
    >
      <motion.div
        key={key}
        className={className}
        variants={fadeUp}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <FrozenOutlet />
      </motion.div>
    </AnimatePresence>
  );
}
