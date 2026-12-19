import { describe, expect, it } from "vitest";
import {
  isNightBooked,
  latestCheckOut,
  normalizeRanges,
  overlapsBooked,
} from "./availability";

const ranges = normalizeRanges([
  { checkIn: "2026-11-20T00:00:00.000Z", checkOut: "2026-11-23T00:00:00.000Z" },
  { checkIn: "2026-11-12T00:00:00.000Z", checkOut: "2026-11-16T00:00:00.000Z" },
]);

describe("availability", () => {
  it("normalizes API timestamps to dates and sorts them", () => {
    expect(ranges).toEqual([
      { checkIn: "2026-11-12", checkOut: "2026-11-16" },
      { checkIn: "2026-11-20", checkOut: "2026-11-23" },
    ]);
  });

  it("treats ranges as half-open: the check-out day is free", () => {
    expect(isNightBooked("2026-11-11", ranges)).toBe(false);
    expect(isNightBooked("2026-11-12", ranges)).toBe(true);
    expect(isNightBooked("2026-11-15", ranges)).toBe(true);
    expect(isNightBooked("2026-11-16", ranges)).toBe(false);
  });

  it("detects stays that would use a booked night", () => {
    expect(overlapsBooked("2026-11-10", "2026-11-12", ranges)).toBe(false);
    expect(overlapsBooked("2026-11-16", "2026-11-20", ranges)).toBe(false);
    expect(overlapsBooked("2026-11-10", "2026-11-13", ranges)).toBe(true);
    expect(overlapsBooked("2026-11-17", "2026-11-25", ranges)).toBe(true);
  });

  it("finds the latest possible check-out before the next booking", () => {
    expect(latestCheckOut("2026-11-08", ranges)).toBe("2026-11-12");
    expect(latestCheckOut("2026-11-16", ranges)).toBe("2026-11-20");
    expect(latestCheckOut("2026-11-23", ranges)).toBeUndefined();
  });
});
