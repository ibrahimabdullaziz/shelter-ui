import type { Booking } from "../types/api";

/** A stay counts as finished once it's COMPLETED, or CONFIRMED with check-out passed. */
export function hasFinishedStay(bookings: Booking[], unitId: string, now = new Date()) {
  return bookings.some(
    (booking) =>
      booking.unitId === unitId &&
      (booking.status === "COMPLETED" ||
        (booking.status === "CONFIRMED" && new Date(booking.checkOut) <= now)),
  );
}
