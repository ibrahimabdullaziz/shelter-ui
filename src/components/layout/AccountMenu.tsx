import {
  CalendarDays,
  Heart,
  House,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  useBecomeHostMutation,
  useLogoutMutation,
} from "../../hooks/useAuthQueries";
import { cn } from "../../lib/cn";
import { getApiErrorMessage } from "../../lib/getApiErrorMessage";
import { canActAsGuest } from "../../lib/roles";
import type { User } from "../../types/api";
import { Avatar } from "../ui/Avatar";
import { toast } from "../ui/toastStore";

interface AccountMenuProps {
  user: User | undefined;
  favoriteCount: number;
}

const itemClasses =
  "flex w-full items-center gap-3 rounded-input px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none";

function MenuLink({ to, icon, children, badge }: { to: string; icon: ReactNode; children: ReactNode; badge?: number }) {
  return (
    <Link role="menuitem" to={to} className={itemClasses}>
      <span className="text-text [&>svg]:size-4">{icon}</span>
      <span className="flex-1">{children}</span>
      {badge ? (
        <span className="rounded-pill bg-primary-soft px-2 text-xs leading-5 text-primary-strong">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * The menu pill on the right of the navbar. It holds the account actions,
 * and on small screens the main links too.
 */
export function AccountMenu({ user, favoriteCount }: AccountMenuProps) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logoutMutation = useLogoutMutation();
  const becomeHostMutation = useBecomeHostMutation();
  // Closing on navigation: the menu is open only for the path it was opened on.
  const isOpen = openPath === pathname;
  const close = () => setOpenPath(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenPath(null);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const becomeHost = () =>
    becomeHostMutation.mutate(undefined, {
      onSuccess: () => {
        close();
        toast.success("Welcome, host! Add your first listing.");
        navigate("/host/units");
      },
      onError: (error) => toast.error(getApiErrorMessage(error)),
    });

  const role = user?.role;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={toggleRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={user ? `Account menu for ${user.firstName}` : "Open menu"}
        onClick={() => setOpenPath(isOpen ? null : pathname)}
        className={cn(
          "flex h-10 items-center gap-2 rounded-pill border border-border-strong bg-surface pr-1 pl-3 transition-[border-color,box-shadow] duration-200 hover:border-ink hover:shadow-card",
          !user && "pr-3",
          isOpen && "border-ink shadow-card",
        )}
      >
        <Menu className="size-4 text-ink" aria-hidden="true" />
        {user && <Avatar firstName={user.firstName} lastName={user.lastName} tone="olive" size="sm" className="size-8" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ originX: 1, originY: 0 }}
            className="absolute top-[calc(100%+8px)] right-0 z-50 w-64 rounded-card border border-border bg-surface p-2 shadow-float"
          >
            {user && (
              <div className="mb-1 border-b border-border px-3 pt-1.5 pb-3">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-xs text-text">{user.email}</p>
              </div>
            )}

            {/* Main links, only shown here on small screens. */}
            <div className="md:hidden">
              <MenuLink to="/" icon={<Search />}>Explore</MenuLink>
            </div>

            {user ? (
              <>
                {canActAsGuest(role) && (
                  <>
                    <MenuLink to="/favorites" icon={<Heart />} badge={favoriteCount}>Favorites</MenuLink>
                    <MenuLink to="/bookings" icon={<CalendarDays />}>My trips</MenuLink>
                  </>
                )}
                {role === "HOST" && (
                  <MenuLink to="/host" icon={<LayoutDashboard />}>Host dashboard</MenuLink>
                )}
                {role === "GUEST" && (
                  <button role="menuitem" type="button" className={itemClasses} onClick={becomeHost} disabled={becomeHostMutation.isPending}>
                    <House className="size-4 text-text" aria-hidden="true" />
                    {becomeHostMutation.isPending ? "Setting up hosting…" : "Become a host"}
                  </button>
                )}
                {role === "ADMIN" && (
                  <MenuLink to="/admin" icon={<ShieldCheck />}>Admin catalog</MenuLink>
                )}
                <div className="my-1 border-t border-border" />
                <button
                  role="menuitem"
                  type="button"
                  className={cn(itemClasses, "text-primary-strong")}
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  {logoutMutation.isPending ? "Logging out…" : "Log out"}
                </button>
              </>
            ) : (
              <>
                <MenuLink to="/login" icon={<LogIn />}>Log in</MenuLink>
                <MenuLink to="/register" icon={<UserPlus />}>Sign up</MenuLink>
                <MenuLink to="/register?role=host" icon={<House />}>Become a host</MenuLink>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
