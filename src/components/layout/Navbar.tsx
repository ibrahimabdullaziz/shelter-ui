import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useCurrentUserQuery } from "../../hooks/useAuthQueries";
import { useFavoriteUnitIds } from "../../hooks/useFavorites";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { canActAsGuest } from "../../lib/roles";
import { useAuthStore } from "../../store/authStore";
import { ButtonLink } from "../ui/Button";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

function NavItemLink({ to, label, end, badge }: NavItem & { badge?: number }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "relative inline-flex h-10 items-center gap-1.5 px-1 text-sm transition-colors duration-200",
          isActive ? "font-semibold text-primary-strong" : "text-text hover:text-ink",
        )
      }
    >
      {({ isActive }) => (
        <>
          {label}
          {badge ? (
            <span className="rounded-pill bg-primary-soft px-1.5 text-[11px] leading-[18px] font-semibold text-primary-strong">
              {badge}
            </span>
          ) : null}
          {isActive && (
            <motion.span
              layoutId="nav-active"
              transition={spring.snappy}
              className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-pill bg-primary"
              aria-hidden="true"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

export function Navbar() {
  const authStatus = useAuthStore((state) => state.authStatus);
  const currentUserQuery = useCurrentUserQuery();
  const user = currentUserQuery.data;
  const isAuthenticated = authStatus === "authenticated" && Boolean(user);
  const actsAsGuest = isAuthenticated && canActAsGuest(user?.role);
  const favoritesQuery = useFavoriteUnitIds(actsAsGuest);
  const favoriteCount = favoritesQuery.data?.length ?? 0;

  // Gain a shadow and a frosted background once the page scrolls.
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  const links: Array<NavItem & { badge?: number }> = [{ to: "/", label: "Explore", end: true }];
  if (!isAuthenticated || actsAsGuest) {
    links.push({ to: "/favorites", label: "Favorites", badge: favoriteCount });
    links.push({ to: "/bookings", label: "My trips" });
  }
  if (user?.role === "HOST") links.push({ to: "/host", label: "Host dashboard" });
  if (user?.role === "ADMIN") links.push({ to: "/admin", label: "Admin" });

  return (
    <header
      className={cn(
        "sticky top-0 z-[100] border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled
          ? "border-border bg-canvas/85 shadow-[0_6px_24px_rgb(43_30_23/0.06)] backdrop-blur-md"
          : "border-transparent bg-canvas",
      )}
    >
      <div className="mx-auto grid h-[72px] w-[min(100%-32px,1240px)] grid-cols-[1fr_auto] items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:w-[min(100%-64px,1240px)]">
        <Logo className="justify-self-start" />

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <NavItemLink key={link.to} {...link} />
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2 sm:gap-3">
          {!isAuthenticated && (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm" className="max-sm:hidden">
                Log in
              </ButtonLink>
              <ButtonLink to="/register" variant="primary" size="sm">
                Sign up
              </ButtonLink>
            </>
          )}
          {/* Signed out, the menu is only needed for the links on small screens. */}
          <div className={cn(!isAuthenticated && "md:hidden")}>
            <AccountMenu user={isAuthenticated ? user : undefined} favoriteCount={favoriteCount} />
          </div>
        </div>
      </div>
    </header>
  );
}
