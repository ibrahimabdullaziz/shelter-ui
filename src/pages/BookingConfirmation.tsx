import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router-dom";
import { AuthCardPage, AuthCardHeader, AuthStep } from "../components/auth/AuthCard";
import { Alert } from "../components/ui/Alert";
import { ButtonLink } from "../components/ui/Button";
import { SuccessCheck } from "../components/ui/SuccessCheck";
import { EmptyState } from "../components/ui/EmptyState";
import { formatPrice } from "../lib/format";
import { listMyBookings } from "../api/bookings";
import { listCurrencies } from "../api/catalog";
import { useUnitQuery } from "../hooks/useUnitsQuery";
import {
  calculateBookingPrice,
  formatBookingDate,
  parseDateOnlyUtc,
} from "../components/features/bookings/bookingDateUtils";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { BookingStatusBadge } from "../components/features/bookings/BookingStatusBadge";
import { bookingKeys } from "../queries/bookingKeys";
import { catalogKeys } from "../queries/catalogKeys";
import type { Booking } from "../types/api";

interface BookingConfirmationState {
  booking?: Booking;
  currencyCode?: string;
}

function formatBookingTotal(totalPrice: number | string, currencyCode?: string): string {
  const amount = Number(totalPrice);
  if (!Number.isFinite(amount)) return "Amount unavailable";
  return formatPrice(amount, currencyCode, { cents: true });
}

function normalizeBookingDate(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const dateOnly = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return undefined;
  if (value.length > 10 && !Number.isFinite(Date.parse(value))) {
    return undefined;
  }
  return parseDateOnlyUtc(dateOnly) === null ? undefined : dateOnly;
}

function getValidBooking(
  value: unknown,
  expectedId?: string,
): Booking | undefined {
  if (!value || typeof value !== "object") return undefined;

  const booking = value as Partial<Booking>;
  if (
    !expectedId ||
    booking.id !== expectedId ||
    typeof booking.unitId !== "string" ||
    !booking.unitId ||
    typeof booking.guestId !== "string" ||
    !booking.guestId
  ) {
    return undefined;
  }

  if (
    booking.status !== "PENDING" &&
    booking.status !== "CONFIRMED" &&
    booking.status !== "REJECTED" &&
    booking.status !== "CANCELLED" &&
    booking.status !== "COMPLETED"
  ) {
    return undefined;
  }

  const checkIn = normalizeBookingDate(booking.checkIn);
  const checkOut = normalizeBookingDate(booking.checkOut);
  if (!checkIn || !checkOut) return undefined;
  const nights = calculateBookingPrice(checkIn, checkOut, 1).nights;
  const totalPrice = Number(booking.totalPrice);
  if (
    nights <= 0 ||
    !Number.isFinite(totalPrice) ||
    totalPrice < 0 ||
    (typeof booking.totalPrice !== "number" &&
      typeof booking.totalPrice !== "string")
  ) {
    return undefined;
  }

  return {
    id: booking.id,
    unitId: booking.unitId,
    guestId: booking.guestId,
    checkIn,
    checkOut,
    totalPrice: booking.totalPrice,
    status: booking.status,
  };
}

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const state = location.state as BookingConfirmationState | null;
  const bookingFromState = getValidBooking(state?.booking, id);

  const bookingsQuery = useQuery({
    queryKey: bookingKeys.mine(),
    queryFn: listMyBookings,
    enabled: Boolean(id),
    retry: false,
    refetchOnMount: "always",
    refetchInterval: (query) => {
      const currentBooking = query.state.data?.find((item) => item.id === id);
      return currentBooking && currentBooking.status !== "PENDING" ? false : 5_000;
    },
  });

  const bookingFromApi = bookingsQuery.data
    ?.map((item) => getValidBooking(item, id))
    .find((item) => item !== undefined);
  const booking = bookingFromApi ?? bookingFromState;
  const {
    data: unit,
    isLoading: isUnitLoading,
    isError: isUnitError,
    refetch: refetchUnit,
  } = useUnitQuery(booking?.unitId ?? "");
  const currenciesQuery = useQuery({
    queryKey: catalogKeys.currencies(),
    queryFn: listCurrencies,
    enabled: Boolean(unit?.currencyId),
    staleTime: 5 * 60_000,
  });

  if (!booking && bookingsQuery.isLoading) {
    return (
      <AuthCardPage inShell>
        <p role="status" aria-live="polite" className="py-6 text-center text-sm text-text">
          Loading your booking…
        </p>
      </AuthCardPage>
    );
  }

  if (!booking) {
    return (
      <AuthCardPage inShell footer={<ButtonLink to="/bookings" variant="ghost">View your trips</ButtonLink>}>
        {bookingsQuery.isError ? (
          <QueryErrorState error={bookingsQuery.error} onRetry={() => void bookingsQuery.refetch()} />
        ) : (
          <EmptyState
            icon="?"
            title="Booking not found"
            description="This booking is missing or the link is out of date."
          />
        )}
      </AuthCardPage>
    );
  }

  const currencyCode =
    state?.currencyCode ??
    currenciesQuery.data?.find((currency) => currency.id === unit?.currencyId)?.code;
  const amount = formatBookingTotal(booking.totalPrice, currencyCode);
  const nights = calculateBookingPrice(booking.checkIn, booking.checkOut, 1).nights;
  const unitName = unit?.title ?? (isUnitLoading ? "Loading unit…" : `Unit ${booking.unitId}`);
  const rejected = booking.status === "REJECTED" || booking.status === "CANCELLED";

  const message =
    booking.status === "PENDING"
      ? "Your request has been sent to the host. You’ll see an update here once they review it."
      : booking.status === "CONFIRMED"
        ? "The host confirmed your stay. Pack your bags."
        : booking.status === "REJECTED"
          ? "The host couldn’t accept these dates. Try another stay or different nights."
          : booking.status === "CANCELLED"
            ? "This booking was cancelled."
            : "This stay is complete. Thanks for staying with us.";

  return (
    <AuthCardPage
      inShell
      footer={
        <div className="flex items-center justify-center gap-4 text-[13px]">
          <Link to={`/units/${booking.unitId}`} className="font-semibold text-text hover:text-ink">
            Return to the listing
          </Link>
        </div>
      }
    >
      <AuthStep>
        <AuthCardHeader
          icon={
            rejected ? (
              <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-danger-soft text-danger text-2xl">
                !
              </span>
            ) : (
              <SuccessCheck />
            )
          }
          title={booking.status === "PENDING" ? "Request sent" : rejected ? "Not confirmed" : "Booking confirmed"}
        >
          {message}
        </AuthCardHeader>

        {bookingsQuery.isError && (
          <div className="mb-4">
            <QueryErrorState error={bookingsQuery.error} onRetry={() => void bookingsQuery.refetch()} />
          </div>
        )}

        <dl className="grid gap-px overflow-hidden rounded-card border border-border bg-border text-sm">
          <Row label="Stay at">
            {isUnitError ? (
              <button type="button" onClick={() => void refetchUnit()} className="font-semibold text-primary">
                Couldn’t load the name. Retry
              </button>
            ) : (
              <Link to={`/units/${booking.unitId}`} className="font-semibold text-ink hover:text-primary-strong">
                {unitName}
              </Link>
            )}
          </Row>
          <Row label="Dates">
            <time dateTime={booking.checkIn}>{formatBookingDate(booking.checkIn)}</time>
            {" → "}
            <time dateTime={booking.checkOut}>{formatBookingDate(booking.checkOut)}</time>
            <span className="text-text"> · {nights} {nights === 1 ? "night" : "nights"}</span>
          </Row>
          <Row label="Status">
            <BookingStatusBadge status={booking.status} />
          </Row>
          <Row label="Total">
            <span className="font-display text-lg text-ink">{amount}</span>
          </Row>
          <Row label="Reference">
            <span className="font-mono text-xs text-text">{booking.id}</span>
          </Row>
        </dl>

        <div className="mt-6 grid gap-2.5">
          <ButtonLink to="/bookings" variant="primary" size="lg" block>
            View my trips
          </ButtonLink>
          <ButtonLink to="/" variant="outline" size="lg" block>
            Keep exploring
          </ButtonLink>
        </div>
      </AuthStep>
      {booking.status === "PENDING" && (
        <div className="mt-4">
          <Alert tone="info">We’ll refresh this page automatically while the host decides.</Alert>
        </div>
      )}
    </AuthCardPage>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 bg-surface px-4 py-3">
      <dt className="text-[13px] text-text">{label}</dt>
      <dd className="min-w-0 text-ink">{children}</dd>
    </div>
  );
}
