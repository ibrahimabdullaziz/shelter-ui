import { describe, expect, it } from "vitest";
import { calculateBookingPrice } from "./bookingDateUtils";
import { sanitizeTrip } from "./useBookingForm";

describe("calculateBookingPrice", () => {
  it("calculates nights and total for a valid date range", () => {
    expect(calculateBookingPrice("2026-10-10", "2026-10-13", 120)).toEqual({
      nights: 3,
      totalPrice: 360,
    });
  });

  it("counts calendar nights consistently across daylight-saving boundaries", () => {
    expect(calculateBookingPrice("2026-03-07", "2026-03-09", 120)).toEqual({
      nights: 2,
      totalPrice: 240,
    });
  });

  it("rejects an invalid range", () => {
    expect(calculateBookingPrice("2026-10-13", "2026-10-10", 120)).toEqual({
      nights: 0,
      totalPrice: 0,
    });
  });

  it("rejects invalid or negative prices", () => {
    expect(calculateBookingPrice("2026-10-10", "2026-10-13", -1)).toEqual({
      nights: 0,
      totalPrice: 0,
    });
    expect(
      calculateBookingPrice("2026-10-10", "2026-10-13", Number.NaN),
    ).toEqual({ nights: 0, totalPrice: 0 });
  });
});

describe("sanitizeTrip", () => {
  const today = "2026-11-10";

  it("keeps a valid future trip and caps guests at the listing's maximum", () => {
    expect(sanitizeTrip({ checkIn: "2026-11-12", checkOut: "2026-11-16", guests: 9 }, today, 4)).toEqual({
      checkIn: "2026-11-12",
      checkOut: "2026-11-16",
      guests: 4,
    });
  });

  it("drops past or malformed dates, and a check-out that isn't after check-in", () => {
    expect(sanitizeTrip({ checkIn: "2026-11-01", checkOut: "2026-11-16" }, today, 4)).toEqual({
      checkIn: "",
      checkOut: "",
      guests: 1,
    });
    expect(sanitizeTrip({ checkIn: "2026-11-12", checkOut: "2026-11-12" }, today, 4).checkOut).toBe("");
    expect(sanitizeTrip({ checkIn: "nope" }, today, 4).checkIn).toBe("");
  });
});
