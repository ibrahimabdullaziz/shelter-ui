import { useQuery } from "@tanstack/react-query";
import { Globe } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { listCategories } from "../../api/catalog";
import { useCurrentUserQuery } from "../../hooks/useAuthQueries";
import { catalogKeys } from "../../queries/catalogKeys";
import { Logo } from "./Logo";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-3">
      <h2 className="font-body text-[13px] font-semibold tracking-normal text-white">{title}</h2>
      <ul className="grid gap-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="text-[13px] text-white/60 transition-colors duration-200 hover:text-white"
      >
        {children}
      </Link>
    </li>
  );
}

export function Footer() {
  const { data: user } = useCurrentUserQuery();
  const categoriesQuery = useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  });
  const categories = (categoriesQuery.data ?? []).slice(0, 4);
  const hostLink = user?.role === "HOST" ? "/host" : user ? "/#host" : "/register?role=host";

  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto w-[min(100%-32px,1240px)] md:w-[min(100%-64px,1240px)]">
        <div className="grid gap-10 py-14 md:grid-cols-[1.4fr_2fr]">
          <div className="grid content-start gap-3">
            <Logo tone="light" wordmarkOnly />
            <p className="max-w-56 text-[13px] leading-relaxed text-white/60">
              Warm places to stay, hosted by people who care.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <Column title="Explore">
              <FooterLink to="/">All stays</FooterLink>
              {categories.map((category) => (
                <FooterLink key={category.id} to={`/?categoryId=${category.id}`}>
                  {category.name}
                </FooterLink>
              ))}
            </Column>
            <Column title="Hosting">
              <FooterLink to={hostLink}>
                {user?.role === "HOST" ? "Host dashboard" : "Become a host"}
              </FooterLink>
              {user?.role === "HOST" && <FooterLink to="/host/bookings">Booking requests</FooterLink>}
              {user?.role === "HOST" && <FooterLink to="/host/units">Your listings</FooterLink>}
            </Column>
            <Column title="Account">
              {user ? (
                <>
                  <FooterLink to="/bookings">My trips</FooterLink>
                  <FooterLink to="/favorites">Favorites</FooterLink>
                </>
              ) : (
                <>
                  <FooterLink to="/login">Log in</FooterLink>
                  <FooterLink to="/register">Create an account</FooterLink>
                  <FooterLink to="/forgot-password">Reset password</FooterLink>
                </>
              )}
            </Column>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Shelter. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <Globe className="size-3.5" aria-hidden="true" />
            English (US)
          </p>
        </div>
      </div>
    </footer>
  );
}
