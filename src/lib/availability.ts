/**
 * Booked-date helpers. Dates are "YYYY-MM-DD" strings, which compare
 * correctly as strings. The API's ranges are half-open: a booking from
 * the 12th to the 16th takes the nights of the 12th–15th, and someone
 * else can check in on the 16th.
 */
export interface DateRange {
  checkIn: string;
  checkOut: string;
}

/** "2026-11-12T00:00:00.000Z" → "2026-11-12" */
export function toDateOnly(value: string): string {
  return value.slice(0, 10);
}

export function normalizeRanges(ranges: DateRange[]): DateRange[] {
  return ranges
    .map((range) => ({ checkIn: toDateOnly(range.checkIn), checkOut: toDateOnly(range.checkOut) }))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
}

/** Whether the night starting on `date` is taken. */
export function isNightBooked(date: string, ranges: DateRange[]): boolean {
  return ranges.some((range) => range.checkIn <= date && date < range.checkOut);
}

/** Whether staying from checkIn to checkOut would use any booked night. */
export function overlapsBooked(checkIn: string, checkOut: string, ranges: DateRange[]): boolean {
  return ranges.some((range) => range.checkIn < checkOut && range.checkOut > checkIn);
}

/**
 * The latest check-out possible after checking in on `checkIn`: the start of
 * the next booking, or undefined when nothing comes after.
 */
export function latestCheckOut(checkIn: string, ranges: DateRange[]): string | undefined {
  return ranges
    .filter((range) => range.checkIn > checkIn)
    .map((range) => range.checkIn)
    .sort()[0];
}
