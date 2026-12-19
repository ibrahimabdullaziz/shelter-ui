import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createBooking } from "../../../api/bookings";
import { overlapsBooked, type DateRange } from "../../../lib/availability";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { bookingKeys } from "../../../queries/bookingKeys";
import { unitKeys } from "../../../queries/unitKeys";
import type { CreateBookingPayload } from "../../../types/api";
import {
  calculateBookingPrice,
  getBookingDateErrors,
  getLocalDateToday,
  isDateRangeValid,
  parseDateOnlyUtc,
  toApiDateOnly,
} from "./bookingDateUtils";
import { useLocalToday } from "./useLocalToday";

export interface TripDraft {
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

interface UseBookingFormOptions {
  unitId: string;
  pricePerNight: number;
  maxGuests: number;
  currencyCode?: string;
  /** Dates and guests carried over from the search, used if still valid. */
  initial?: TripDraft;
  booked?: DateRange[];
}

/** Keeps only the parts of a carried-over trip that still make sense. */
export function sanitizeTrip(trip: TripDraft, today: string, maxGuests: number) {
  const checkIn = trip.checkIn && parseDateOnlyUtc(trip.checkIn) !== null && trip.checkIn >= today ? trip.checkIn : "";
  const checkOut = checkIn && trip.checkOut && parseDateOnlyUtc(trip.checkOut) !== null && trip.checkOut > checkIn ? trip.checkOut : "";
  const guests = Math.min(Math.max(1, trip.guests ?? 1), Math.max(1, maxGuests));
  return { checkIn, checkOut, guests };
}

export function useBookingForm({
  unitId,
  pricePerNight,
  maxGuests,
  currencyCode,
  initial = {},
  booked = [],
}: UseBookingFormOptions) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { today, refreshToday } = useLocalToday();
  const [trip, setTrip] = useState(() => sanitizeTrip(initial, getLocalDateToday(), maxGuests));

  const bookingMutation = useMutation({
    mutationKey: bookingKeys.create(),
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: async (booking) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.all }),
        queryClient.invalidateQueries({ queryKey: unitKeys.availability(unitId) }),
      ]);
      navigate(`/bookings/${booking.id}/confirmation`, {
        state: { booking, currencyCode },
      });
    },
    // Someone may have just taken these dates: refresh what's shown as booked.
    onError: () => queryClient.invalidateQueries({ queryKey: unitKeys.availability(unitId) }),
  });

  const { checkIn, checkOut, guests } = trip;
  const { checkInError, checkOutError } = getBookingDateErrors(checkIn, checkOut, today);
  const priceError =
    !Number.isFinite(pricePerNight) || pricePerNight < 0
      ? "The price isn't available, so this stay can't be booked right now."
      : "";
  const hasDates = isDateRangeValid(checkIn, checkOut, today) && !checkInError && !checkOutError;
  const unavailable = hasDates && overlapsBooked(checkIn, checkOut, booked);
  const canSubmit = Boolean(unitId && hasDates && !unavailable && !priceError && guests <= maxGuests);
  const { nights, totalPrice } = calculateBookingPrice(checkIn, checkOut, pricePerNight);

  const update = (patch: Partial<typeof trip>) => {
    setTrip((current) => ({ ...current, ...patch }));
    refreshToday();
    bookingMutation.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const currentToday = getLocalDateToday();
    refreshToday();
    const apiCheckIn = toApiDateOnly(checkIn);
    const apiCheckOut = toApiDateOnly(checkOut);
    if (!canSubmit || !isDateRangeValid(checkIn, checkOut, currentToday) || !apiCheckIn || !apiCheckOut) {
      return;
    }
    bookingMutation.mutate({ unitId, checkIn: apiCheckIn, checkOut: apiCheckOut, guests });
  };

  const serverMessage = bookingMutation.isError ? getApiErrorMessage(bookingMutation.error) : "";

  return {
    checkIn,
    checkOut,
    guests,
    today,
    dateError: checkInError || checkOutError,
    priceError,
    hasDates,
    unavailable: unavailable || /not available for these dates/i.test(serverMessage),
    canSubmit,
    nights,
    totalPrice,
    isPending: bookingMutation.isPending,
    serverMessage,
    setDates: (range: { checkIn: string; checkOut: string }) => update(range),
    setGuests: (value: number) => update({ guests: value }),
    clearDates: () => update({ checkIn: "", checkOut: "" }),
    handleSubmit,
  };
}
