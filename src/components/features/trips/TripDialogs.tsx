import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { cancelBooking, updateBooking } from "../../../api/bookings";
import { getUnitAvailability } from "../../../api/units";
import { overlapsBooked, toDateOnly, type DateRange } from "../../../lib/availability";
import { formatPrice } from "../../../lib/format";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { bookingKeys } from "../../../queries/bookingKeys";
import { unitKeys } from "../../../queries/unitKeys";
import type { Booking } from "../../../types/api";
import { Alert } from "../../ui/Alert";
import { Button } from "../../ui/Button";
import { DateRangeCalendar } from "../../ui/DateRangeCalendar";
import { Modal } from "../../ui/Modal";
import { ReviewForm } from "../reviews/UnitReviews";
import { calculateBookingPrice, isDateRangeValid } from "../bookings/bookingDateUtils";
import { useLocalToday } from "../bookings/useLocalToday";
import { toast } from "../../ui/toastStore";

/* ── Cancel ──────────────────────────────────────────────────────── */

export function CancelTripDialog({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => cancelBooking(booking.id),
    onSuccess: async () => {
      toast.success("Booking cancelled.");
      await queryClient.invalidateQueries({ queryKey: bookingKeys.all });
      onClose();
    },
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Cancel this booking?"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Keep booking
          </Button>
          <Button variant="danger" onClick={() => mutation.mutate()} loading={mutation.isPending}>
            Yes, cancel
          </Button>
        </>
      }
    >
      <div className="grid gap-4 p-6">
        <p className="text-sm leading-relaxed text-text">
          The host won’t be able to confirm this stay after you cancel. You can book again any time while the dates
          are free.
        </p>
        <Alert>{mutation.isError ? getApiErrorMessage(mutation.error) : null}</Alert>
      </div>
    </Modal>
  );
}

/* ── Change dates ────────────────────────────────────────────────── */

export function ChangeDatesDialog({
  booking,
  pricePerNight,
  currencyCode,
  onClose,
}: {
  booking: Booking;
  pricePerNight: number;
  currencyCode?: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { today } = useLocalToday();
  const unitId = booking.unitId;
  const [range, setRange] = useState({
    checkIn: toDateOnly(booking.checkIn),
    checkOut: toDateOnly(booking.checkOut),
  });

  // The unit's bookings, minus this one: its own dates must not block moving it.
  const availability = useQuery({
    queryKey: unitKeys.availability(unitId),
    queryFn: () => getUnitAvailability(unitId),
    staleTime: 30_000,
  });
  const otherBookings: DateRange[] = (availability.data?.bookedRanges ?? []).filter(
    (booked) =>
      !(toDateOnly(booked.checkIn) === toDateOnly(booking.checkIn) && toDateOnly(booked.checkOut) === toDateOnly(booking.checkOut)),
  );

  const hasDates = isDateRangeValid(range.checkIn, range.checkOut, today);
  const unavailable = hasDates && overlapsBooked(range.checkIn, range.checkOut, otherBookings);
  const unchanged = range.checkIn === toDateOnly(booking.checkIn) && range.checkOut === toDateOnly(booking.checkOut);
  const { nights, totalPrice } = calculateBookingPrice(range.checkIn, range.checkOut, pricePerNight);
  const canSave = hasDates && !unavailable && !unchanged;

  const mutation = useMutation({
    mutationFn: () =>
      updateBooking(booking.id, {
        checkIn: range.checkIn,
        checkOut: range.checkOut,
        guests: booking.guests ?? 1,
      }),
    onSuccess: async () => {
      toast.success("Your dates are updated.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
        queryClient.invalidateQueries({ queryKey: unitKeys.availability(unitId) }),
      ]);
      onClose();
    },
    onError: () => void queryClient.invalidateQueries({ queryKey: unitKeys.availability(unitId) }),
  });

  const message = unavailable
    ? "Those dates overlap another booking. Pick different nights."
    : mutation.isError
      ? getApiErrorMessage(mutation.error)
      : null;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Change dates"
      size="large"
      footer={
        <>
          <p className="text-sm text-text">
            {hasDates ? (
              <>
                <span className="font-semibold text-ink">{formatPrice(totalPrice, currencyCode)}</span> for {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </>
            ) : (
              "Pick new check-in and check-out dates."
            )}
          </p>
          <Button variant="primary" onClick={() => mutation.mutate()} disabled={!canSave} loading={mutation.isPending}>
            Save new dates
          </Button>
        </>
      }
    >
      <div className="grid gap-4 p-6">
        <div className="mx-auto w-full max-w-[380px]">
          <DateRangeCalendar
            checkIn={range.checkIn}
            checkOut={range.checkOut}
            onChange={(next) => {
              setRange(next);
              mutation.reset();
            }}
            today={today}
            booked={otherBookings}
          />
        </div>
        <Alert>{message}</Alert>
        {unchanged && !message && (
          <p className="text-center text-xs text-muted">These are your current dates. Pick new ones to change them.</p>
        )}
      </div>
    </Modal>
  );
}

/* ── Review ──────────────────────────────────────────────────────── */

export function ReviewTripDialog({
  unitId,
  title,
  onPosted,
  onClose,
}: {
  unitId: string;
  title: string;
  onPosted: () => void;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} title="Leave a review" size="large">
      <p className="px-6 pt-6 text-sm text-text">
        How was <span className="font-semibold text-ink">{title}</span>?
      </p>
      <div className="p-6">
        <ReviewForm
          unitId={unitId}
          onPosted={() => {
            onPosted();
            onClose();
          }}
        />
      </div>
    </Modal>
  );
}
