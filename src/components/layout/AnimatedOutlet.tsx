import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { fadeUp } from "../../lib/motion";

/**
 * Renders the live outlet while mounted, and keeps the last one once the page
 * starts leaving, so it animates out with its own content instead of the next
 * route's. Nested routes (like the host tabs) keep updating while present.
 */
export function FrozenOutlet() {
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

/**
 * Routes that share a layout animate inside it, not as whole pages:
 * the host dashboard tabs, and Log in / Sign up (the photo panel stays put).
 */
function routeGroup(pathname: string) {
  if (pathname.startsWith("/host")) return "/host";
  if (pathname === "/login" || pathname === "/register") return "/auth-split";
  return pathname;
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
