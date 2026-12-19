import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { listHostBookings, listMyBookings } from "../api/bookings";
import { TripCard } from "../components/features/trips/TripCard";
import { EmptyState } from "../components/ui/EmptyState";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { Tabs } from "../components/ui/Tabs";
import { Skeleton } from "../components/ui/Skeleton";
import { useCatalog } from "../hooks/useCatalog";
import { useCurrentUserQuery } from "../hooks/useAuthQueries";
import { ease } from "../lib/motion";
import { tripTab, type TripTab } from "../lib/tripStatus";
import { bookingKeys } from "../queries/bookingKeys";
import type { Booking } from "../types/api";

const tabLabels: Record<TripTab, string> = {
  upcoming: "Upcoming",
  past: "Past",
  cancelled: "Cancelled",
};

const emptyCopy: Record<TripTab, { title: string; description: string }> = {
  upcoming: {
    title: "No trips coming up",
    description: "When you book a stay, it will show up here until check-out.",
  },
  past: {
    title: "No past trips yet",
    description: "Finished stays appear here, where you can leave a review.",
  },
  cancelled: {
    title: "Nothing cancelled",
    description: "Cancelled and declined bookings are kept here for your records.",
  },
};

function isTripTab(value: string | null): value is TripTab {
  return value === "upcoming" || value === "past" || value === "cancelled";
}

function TripListSkeleton() {
  return (
    <div className="grid gap-4" role="status" aria-label="Loading trips">
      {[0, 1].map((row) => (
        <div key={row} className="grid gap-4 rounded-hero border border-border bg-surface p-5 sm:grid-cols-[152px_minmax(0,1fr)]">
          <Skeleton className="aspect-[4/3] rounded-media sm:aspect-auto sm:h-32" />
          <div className="grid content-start gap-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MyBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUser = useCurrentUserQuery();
  const isGuest = currentUser.data?.role === "GUEST";
  const isHost = currentUser.data?.role === "HOST";
  const { currencyCode, locationLabel } = useCatalog();

  const tripsQuery = useQuery({
    queryKey: bookingKeys.mine(),
    queryFn: listMyBookings,
    enabled: isGuest,
    staleTime: 30_000,
  });
  const requestsQuery = useQuery({
    queryKey: bookingKeys.host(),
    queryFn: listHostBookings,
    enabled: isHost,
    staleTime: 30_000,
  });

  const requestedTab = searchParams.get("tab");
  const tab: TripTab = isTripTab(requestedTab) ? requestedTab : "upcoming";
  const trips = useMemo<Booking[]>(() => tripsQuery.data ?? [], [tripsQuery.data]);
  const counts = useMemo(() => {
    const totals: Record<TripTab, number> = { upcoming: 0, past: 0, cancelled: 0 };
    for (const booking of trips) totals[tripTab(booking)] += 1;
    return totals;
  }, [trips]);
  const visible = useMemo<Booking[]>(
    () => trips.filter((booking) => tripTab(booking) === tab),
    [trips, tab],
  );

  const selectTab = (next: TripTab) => {
    setSearchParams(next === "upcoming" ? {} : { tab: next }, { replace: true });
  };

  const renderGuestTrips = () => {
    if (tripsQuery.isLoading) return <TripListSkeleton />;
    if (tripsQuery.isError) {
      return <QueryErrorState error={tripsQuery.error} onRetry={() => void tripsQuery.refetch()} />;
    }
    if (!trips.length) {
      return (
        <EmptyState
          icon="▤"
          title="No trips yet"
          description="Find a place you love and your stays will be listed here."
          action={<Link to="/">Explore stays</Link>}
        />
      );
    }
    if (!visible.length) {
      return <EmptyState icon="▤" {...emptyCopy[tab]} />;
    }

    return (
      <motion.div layout className="grid gap-4">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((booking) => (
            <TripCard
              key={booking.id}
              booking={booking}
              tab={tab}
              mode="guest"
              currencyCode={currencyCode(booking.unit?.currencyId ?? "")}
              locationLabel={booking.unit ? locationLabel(booking.unit.cityId) : undefined}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: ease.out } }}
        className="mb-8"
      >
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Your trips</p>
        <h1 className="mt-2 text-[34px] leading-tight text-ink sm:text-[42px]">My trips</h1>
        <p className="mt-2 max-w-xl text-[15px] text-text">
          Check dates, change a pending stay, or leave a review once you’ve checked out.
        </p>
      </motion.header>

      {isGuest && (
        <section aria-labelledby="my-trips-title" className="grid gap-6">
          <h2 id="my-trips-title" className="sr-only">
            Your reservations
          </h2>
          <div className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
            <Tabs
              groupId="trips-tabs"
              label="Filter trips"
              value={tab}
              onChange={selectTab}
              className="min-w-max sm:min-w-0"
              items={(Object.keys(tabLabels) as TripTab[]).map((value) => ({
                value,
                label: tabLabels[value],
                count: tripsQuery.data ? counts[value] : undefined,
              }))}
            />
          </div>
          <div role="tabpanel" aria-label={tabLabels[tab]}>
            {renderGuestTrips()}
          </div>
        </section>
      )}

      {isHost && (
        <section aria-labelledby="requests-title" className="mt-12 grid gap-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="requests-title" className="text-2xl text-ink">
              Requests for your places
            </h2>
            {requestsQuery.data && (
              <span className="text-sm text-text">{requestsQuery.data.length} total</span>
            )}
          </div>
          {requestsQuery.isLoading ? (
            <TripListSkeleton />
          ) : requestsQuery.isError ? (
            <QueryErrorState error={requestsQuery.error} onRetry={() => void requestsQuery.refetch()} />
          ) : !requestsQuery.data?.length ? (
            <EmptyState
              icon="▤"
              title="No booking requests"
              description="Guest requests for your places will appear here."
            />
          ) : (
            <div className="grid gap-4">
              {requestsQuery.data.map((booking) => (
                <TripCard
                  key={booking.id}
                  booking={booking}
                  tab={tripTab(booking)}
                  mode="host"
                  currencyCode={currencyCode(booking.unit?.currencyId ?? "")}
                  locationLabel={booking.unit ? locationLabel(booking.unit.cityId) : undefined}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
