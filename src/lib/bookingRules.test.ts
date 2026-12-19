import { describe, expect, it } from "vitest";
import type { Booking } from "../types/api";
import { hasFinishedStay } from "./bookingRules";

const booking = (patch: Partial<Booking>): Booking => ({
  id: "b1",
  unitId: "u1",
  guestId: "g1",
  checkIn: "2026-11-01T00:00:00.000Z",
  checkOut: "2026-11-05T00:00:00.000Z",
  totalPrice: 400,
  status: "PENDING",
  ...patch,
});

const now = new Date("2026-11-10T12:00:00Z");

describe("hasFinishedStay", () => {
  it("counts completed stays at this unit", () => {
    expect(hasFinishedStay([booking({ status: "COMPLETED" })], "u1", now)).toBe(true);
  });

  it("counts confirmed stays whose check-out has passed", () => {
    expect(hasFinishedStay([booking({ status: "CONFIRMED" })], "u1", now)).toBe(true);
    expect(
      hasFinishedStay([booking({ status: "CONFIRMED", checkOut: "2026-11-20T00:00:00.000Z" })], "u1", now),
    ).toBe(false);
  });

  it("ignores other units and unfinished statuses", () => {
    expect(hasFinishedStay([booking({ status: "COMPLETED", unitId: "u2" })], "u1", now)).toBe(false);
    expect(hasFinishedStay([booking({ status: "PENDING" }), booking({ status: "CANCELLED" })], "u1", now)).toBe(false);
  });
});
