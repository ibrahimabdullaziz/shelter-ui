import { describe, expect, it } from "vitest";
import type { Booking, BookingStatus } from "../types/api";
import { tripTab } from "./tripStatus";

const now = new Date("2027-01-10T12:00:00Z");

function trip(status: BookingStatus, checkOut: string): Booking {
  return { id: "b", unitId: "u", guestId: "g", checkIn: "2027-01-08", checkOut, totalPrice: 100, status };
}

describe("tripTab", () => {
  it("puts future pending and confirmed stays under upcoming", () => {
    expect(tripTab(trip("PENDING", "2027-01-20"), now)).toBe("upcoming");
    expect(tripTab(trip("CONFIRMED", "2027-01-20"), now)).toBe("upcoming");
  });

  it("puts cancelled and rejected stays under cancelled, whatever the dates", () => {
    expect(tripTab(trip("CANCELLED", "2027-01-20"), now)).toBe("cancelled");
    expect(tripTab(trip("REJECTED", "2027-01-01"), now)).toBe("cancelled");
  });

  it("puts completed stays and confirmed stays past their check-out under past", () => {
    expect(tripTab(trip("COMPLETED", "2027-01-20"), now)).toBe("past");
    expect(tripTab(trip("CONFIRMED", "2027-01-05"), now)).toBe("past");
  });
});
