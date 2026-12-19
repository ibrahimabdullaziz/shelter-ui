import type { Booking } from "../types/api";

export type TripTab = "upcoming" | "past" | "cancelled";

export const tripTabs: TripTab[] = ["upcoming", "past", "cancelled"];

/**
 * Which tab a guest's booking belongs to. Cancelled and rejected stays are
 * never "upcoming"; anything whose check-out has passed counts as past.
 */
export function tripTab(booking: Booking, now = new Date()): TripTab {
  if (booking.status === "CANCELLED" || booking.status === "REJECTED") return "cancelled";
  if (booking.status === "COMPLETED") return "past";
  if (new Date(booking.checkOut) <= now) return "past";
  return "upcoming";
}
