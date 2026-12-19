import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "../../lib/cn";
import { ease } from "../../lib/motion";
import {
  isNightBooked,
  latestCheckOut,
  type DateRange,
} from "../../lib/availability";

interface DateRangeCalendarProps {
  checkIn: string;
  checkOut: string;
  onChange: (range: { checkIn: string; checkOut: string }) => void;
  /** First selectable day, "YYYY-MM-DD". */
  today: string;
  booked?: DateRange[];
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const pad = (value: number) => String(value).padStart(2, "0");
const toKey = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

function monthDays(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7; // Monday first
  return { daysInMonth, leading };
}

const monthLabel = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const fullLabel = (key: string) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * One month at a time. The first click picks check-in, the second picks
 * check-out. Past days and booked nights can't be picked, and check-out
 * can't jump over another booking.
 */
export function DateRangeCalendar({
  checkIn,
  checkOut,
  onChange,
  today,
  booked = [],
}: DateRangeCalendarProps) {
  const start = checkIn || today;
  const [view, setView] = useState(() => ({
    year: Number(start.slice(0, 4)),
    month: Number(start.slice(5, 7)) - 1,
  }));
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState<string | null>(null);

  const choosingCheckOut = Boolean(checkIn && !checkOut);
  const limit = choosingCheckOut ? latestCheckOut(checkIn, booked) : undefined;
  const todayMonth = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 };
  const atFirstMonth = view.year === todayMonth.year && view.month === todayMonth.month;

  const shift = (delta: number) => {
    setDirection(delta);
    setView(({ year, month }) => {
      const next = month + delta;
      return { year: year + Math.floor(next / 12), month: ((next % 12) + 12) % 12 };
    });
  };

  const isSelectable = (key: string) => {
    if (key < today) return false;
    if (choosingCheckOut) {
      if (key > checkIn) return !limit || key <= limit;
      return !isNightBooked(key, booked); // an earlier day restarts as check-in
    }
    return !isNightBooked(key, booked);
  };

  const pick = (key: string) => {
    if (choosingCheckOut && key > checkIn) onChange({ checkIn, checkOut: key });
    else onChange({ checkIn: key, checkOut: "" });
  };

  const rangeEnd = checkOut || (choosingCheckOut && hovered && hovered > checkIn ? hovered : "");
  const { daysInMonth, leading } = monthDays(view.year, view.month);

  return (
    <div className="grid gap-3 select-none">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={atFirstMonth}
          aria-label="Previous month"
          className="grid size-8 place-items-center rounded-full text-ink transition-colors hover:bg-sand-muted disabled:opacity-30"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="font-display text-[15px] text-ink" aria-live="polite">
          {monthLabel(view.year, view.month)}
        </p>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="grid size-8 place-items-center rounded-full text-ink transition-colors hover:bg-sand-muted"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={`${view.year}-${view.month}`}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ x: dir * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: ease.out }}
            className="grid grid-cols-7 gap-y-1"
            role="grid"
            aria-label={monthLabel(view.year, view.month)}
            onMouseLeave={() => setHovered(null)}
          >
            {Array.from({ length: leading }, (_, index) => (
              <span key={`blank-${index}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const key = toKey(view.year, view.month, index + 1);
              const selectable = isSelectable(key);
              const nightBooked = key >= today && isNightBooked(key, booked);
              const isStart = key === checkIn;
              const isEnd = key === rangeEnd;
              const inRange = Boolean(checkIn && rangeEnd && key > checkIn && key < rangeEnd);

              return (
                <div
                  key={key}
                  className={cn(
                    "relative flex h-10 items-center justify-center",
                    (inRange || (isStart && rangeEnd) || (isEnd && checkIn)) && "bg-primary-soft/70",
                    isStart && rangeEnd && "rounded-l-full",
                    isEnd && "rounded-r-full",
                  )}
                >
                  <button
                    type="button"
                    disabled={!selectable}
                    onClick={() => pick(key)}
                    onMouseEnter={() => setHovered(key)}
                    aria-label={`${fullLabel(key)}${nightBooked ? ", booked" : ""}${isStart ? ", check-in" : ""}${isEnd && checkOut ? ", check-out" : ""}`}
                    aria-pressed={isStart || (isEnd && Boolean(checkOut))}
                    className={cn(
                      "relative z-10 grid size-10 place-items-center rounded-full text-[13px] transition-[background-color,color,transform] duration-150",
                      isStart || (isEnd && checkOut)
                        ? "bg-ink font-semibold text-white"
                        : selectable
                          ? "text-ink hover:scale-105 hover:bg-surface hover:shadow-card"
                          : "cursor-not-allowed text-muted/60",
                      nightBooked && !selectable && !isStart && "line-through decoration-muted",
                      key === today && !isStart && "font-semibold underline decoration-primary underline-offset-4",
                    )}
                  >
                    {index + 1}
                  </button>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="text-xs text-text" aria-live="polite">
        {choosingCheckOut
          ? limit
            ? `Pick a check-out date, up to ${fullLabel(limit).split(", ").slice(1).join(", ")}.`
            : "Now pick your check-out date."
          : checkIn
            ? "Pick a new check-in date to start over."
            : "Pick your check-in date."}
      </p>
    </div>
  );
}
