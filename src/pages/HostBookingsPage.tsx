import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { CalendarRange, Check, X } from "lucide-react";
import { useState } from "react";
import { completeBooking, listHostBookings } from "../api/bookings";
import { calculateBookingPrice, formatBookingDate } from "../components/features/bookings/bookingDateUtils";
import { formatPrice } from "../lib/format";
import { BookingStatusBadge } from "../components/features/bookings/BookingStatusBadge";
import { useBookingActions } from "../components/features/bookings/useBookingActions";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { toast } from "../components/ui/toastStore";
import { useCatalog } from "../hooks/useCatalog";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import { ease } from "../lib/motion";
import { bookingKeys } from "../queries/bookingKeys";
import type { Booking } from "../types/api";

type Filter = "pending" | "all";

function guestName(booking: Booking) {
  return booking.guest ? `${booking.guest.firstName} ${booking.guest.lastName}` : "A guest";
}

function RequestRow({ booking }: { booking: Booking }) {
  const { currencyCode, locationLabel } = useCatalog();
  const queryClient = useQueryClient();
  const actions = useBookingActions(booking.id, booking.status, "host");
  const { nights } = calculateBookingPrice(booking.checkIn, booking.checkOut, 0);
  const currency = booking.unit ? currencyCode(booking.unit.currencyId) : undefined;
  const checkedOut = new Date(booking.checkOut) <= new Date();
  const canComplete = booking.status === "CONFIRMED" && checkedOut;

  const complete = useMutation({
    mutationFn: () => completeBooking(booking.id),
    onSuccess: async () => {
      toast.success("Marked as completed. The guest can now leave a review.");
      await queryClient.invalidateQueries({ queryKey: bookingKeys.all });
    },
  });

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="grid gap-4 rounded-hero border border-border bg-surface p-5 shadow-card sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
    >
      <div className="grid min-w-0 gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-lg text-ink">{guestName(booking)}</h3>
          <BookingStatusBadge status={booking.status} />
        </div>
        <p className="text-sm text-text">
          {booking.unit?.title ?? "Your place"}
          {booking.unit && locationLabel(booking.unit.cityId) ? ` · ${locationLabel(booking.unit.cityId)}` : ""}
        </p>
        <p className="text-sm text-text">
          {formatBookingDate(booking.checkIn)} → {formatBookingDate(booking.checkOut)}
          <span className="mx-1.5 text-muted">·</span>
          {nights} {nights === 1 ? "night" : "nights"}
          {booking.guests ? (
            <>
              <span className="mx-1.5 text-muted">·</span>
              {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
            </>
          ) : null}
        </p>
        <p className="text-sm font-semibold text-ink">{formatPrice(Number(booking.totalPrice), currency, { cents: true })}</p>
        {(actions.error != null || complete.isError) && (
          <Alert>{getApiErrorMessage(actions.error ?? complete.error)}</Alert>
        )}
      </div>

      <div className="flex flex-wrap gap-2 sm:justify-end">
        {actions.availableActions.includes("reject") && (
          <Button variant="outline" size="sm" icon={<X />} disabled={actions.isPending} onClick={() => actions.runAction("reject")}>
            Reject
          </Button>
        )}
        {actions.availableActions.includes("confirm") && (
          <Button variant="primary" size="sm" icon={<Check />} loading={actions.isPending} onClick={() => actions.runAction("confirm")}>
            Confirm
          </Button>
        )}
        {canComplete && (
          <Button variant="outline" size="sm" loading={complete.isPending} onClick={() => complete.mutate()}>
            Mark completed
          </Button>
        )}
      </div>
    </motion.article>
  );
}

export default function HostBookingsPage() {
  const [filter, setFilter] = useState<Filter>("pending");
  const bookingsQuery = useQuery({
    queryKey: bookingKeys.host(),
    queryFn: listHostBookings,
    staleTime: 30_000,
  });
  const all = bookingsQuery.data ?? [];
  const shown = filter === "pending" ? all.filter((booking) => booking.status === "PENDING") : all;

  return (
    <section aria-labelledby="host-bookings-title" className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="host-bookings-title" className="text-2xl text-ink">
            Booking requests
          </h2>
          <p className="mt-1 text-sm text-text">Confirm or decline requests, and mark stays complete after check-out.</p>
        </div>
        <div role="group" aria-label="Filter requests" className="inline-flex rounded-pill bg-sand-muted p-1 text-[13px]">
          {(["pending", "all"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-pill px-3.5 py-1.5 font-semibold transition-colors ${
                filter === value ? "bg-ink text-white" : "text-text hover:text-ink"
              }`}
            >
              {value === "pending" ? "Waiting" : "All"}
            </button>
          ))}
        </div>
      </div>

      {bookingsQuery.isLoading ? (
        <div className="grid gap-4" role="status" aria-label="Loading requests">
          <Skeleton className="h-28 rounded-hero" />
          <Skeleton className="h-28 rounded-hero" />
        </div>
      ) : bookingsQuery.isError ? (
        <QueryErrorState error={bookingsQuery.error} onRetry={() => void bookingsQuery.refetch()} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<CalendarRange className="size-6" />}
          title={filter === "pending" ? "Nothing waiting" : "No booking requests"}
          description={
            filter === "pending"
              ? "New requests for your places will show up here."
              : "Guest requests for your places will appear here."
          }
        />
      ) : (
        <div className="grid gap-4">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((booking) => (
              <RequestRow key={booking.id} booking={booking} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
