import { useQueries } from "@tanstack/react-query";
import { ArrowUpRight, CalendarCheck, Clock3, House, Inbox } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { listHostBookings } from "../api/bookings";
import { listMyUnits } from "../api/units";
import { AnimatedNumber } from "../components/ui/AnimatedNumber";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { getBookingStatusLabel } from "../components/features/bookings/bookingStatus";
import { formatBookingDate } from "../components/features/bookings/bookingDateUtils";
import { staggerParent, fadeUp } from "../lib/motion";
import { bookingKeys } from "../queries/bookingKeys";
import { unitKeys } from "../queries/unitKeys";
import type { Booking, Unit } from "../types/api";

function Stat({
  icon,
  label,
  value,
  hint,
  to,
  isLoading,
  isError,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  to: string;
  isLoading: boolean;
  isError: boolean;
}) {
  return (
    <motion.div variants={fadeUp}>
      <Link
        to={to}
        className="group grid h-full gap-4 rounded-hero border border-border bg-surface p-5 shadow-card transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-float"
      >
        <div className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary [&>svg]:size-[18px]">
            {icon}
          </span>
          <ArrowUpRight className="size-4 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[13px] text-text">{label}</p>
          <p className="mt-1 font-display text-[40px] leading-none text-ink tabular-nums">
            {isLoading ? <Skeleton className="h-10 w-16" /> : isError ? "—" : <AnimatedNumber value={value} />}
          </p>
          <p className="mt-2 text-xs text-muted">{hint}</p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HostOverviewPage() {
  const [unitsQuery, bookingsQuery] = useQueries({
    queries: [
      { queryKey: unitKeys.mine(), queryFn: listMyUnits, staleTime: 30_000 },
      { queryKey: bookingKeys.host(), queryFn: listHostBookings, staleTime: 30_000 },
    ],
  });

  const units: Unit[] = unitsQuery.data ?? [];
  const bookings: Booking[] = bookingsQuery.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const pending = bookings.filter((booking) => booking.status === "PENDING");
  const upcoming = bookings.filter(
    (booking) => booking.status === "CONFIRMED" && booking.checkOut.slice(0, 10) > today,
  );
  const active = units.filter((unit) => unit.isActive).length;

  return (
    <motion.section variants={staggerParent(0.07)} initial="initial" animate="animate" aria-labelledby="host-overview-title">
      <h2 id="host-overview-title" className="sr-only">
        Overview
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={<House />}
          label="Places listed"
          value={units.length}
          hint={`${active} active`}
          to="/host/units"
          isLoading={unitsQuery.isLoading}
          isError={unitsQuery.isError}
        />
        <Stat
          icon={<Clock3 />}
          label="Waiting for you"
          value={pending.length}
          hint="Requests to answer"
          to="/host/bookings"
          isLoading={bookingsQuery.isLoading}
          isError={bookingsQuery.isError}
        />
        <Stat
          icon={<CalendarCheck />}
          label="Upcoming stays"
          value={upcoming.length}
          hint="Confirmed and not yet checked out"
          to="/host/bookings"
          isLoading={bookingsQuery.isLoading}
          isError={bookingsQuery.isError}
        />
        <Stat
          icon={<Inbox />}
          label="All requests"
          value={bookings.length}
          hint="Across every place"
          to="/host/bookings"
          isLoading={bookingsQuery.isLoading}
          isError={bookingsQuery.isError}
        />
      </div>

      <div className="mt-6 grid gap-4">
        {unitsQuery.isError && <QueryErrorState error={unitsQuery.error} onRetry={() => void unitsQuery.refetch()} />}
        {bookingsQuery.isError && (
          <QueryErrorState error={bookingsQuery.error} onRetry={() => void bookingsQuery.refetch()} />
        )}
      </div>

      {pending.length > 0 && (
        <section aria-labelledby="needs-answer-title" className="mt-10 grid gap-4">
          <div className="flex items-baseline justify-between">
            <h2 id="needs-answer-title" className="text-2xl text-ink">
              Needs an answer
            </h2>
            <Link to="/host/bookings" className="text-sm font-semibold text-primary hover:text-primary-strong">
              See all requests
            </Link>
          </div>
          <ul className="grid gap-2.5">
            {pending.slice(0, 3).map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {booking.guest ? `${booking.guest.firstName} ${booking.guest.lastName}` : "A guest"}
                  </p>
                  <p className="text-[13px] text-text">
                    {formatBookingDate(booking.checkIn)} → {formatBookingDate(booking.checkOut)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-warning">{getBookingStatusLabel(booking.status)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </motion.section>
  );
}
