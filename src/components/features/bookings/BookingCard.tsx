import { Check, CircleAlert, Star, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { cn } from "../../../lib/cn";
import type { DateRange } from "../../../lib/availability";
import { formatPrice, pluralize } from "../../../lib/format";
import { ease } from "../../../lib/motion";
import { AnimatedNumber } from "../../ui/AnimatedNumber";
import { Button, ButtonLink } from "../../ui/Button";
import { DateRangeCalendar } from "../../ui/DateRangeCalendar";
import { useBookingForm, type TripDraft } from "./useBookingForm";

export type BookingAccess = "guest" | "signed-out" | "owner" | "admin";

interface BookingCardProps {
  unitId: string;
  pricePerNight: number;
  maxGuests: number;
  currencyCode?: string;
  averageRating?: number;
  initialTrip?: TripDraft;
  booked?: DateRange[];
  access: BookingAccess;
  className?: string;
}

const reveal = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto", transition: { duration: 0.3, ease: ease.out } },
  exit: { opacity: 0, height: 0, transition: { duration: 0.2 } },
};

function formatDay(value: string) {
  if (!value) return "";
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function DateCell({
  label,
  value,
  active,
  onClick,
  className,
}: {
  label: string;
  value: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={active}
      className={cn(
        "grid gap-0.5 px-3.5 py-2.5 text-left transition-colors duration-200 hover:bg-canvas",
        active && "bg-canvas shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
        className,
      )}
    >
      <span className="text-[10px] font-semibold tracking-wider text-ink uppercase">{label}</span>
      <span className={cn("text-[13px]", value ? "text-ink" : "text-muted")}>
        {value ? formatDay(value) : "Add date"}
      </span>
    </button>
  );
}

/** Price, dates, guests and the Reserve button. Sticky beside the listing on desktop. */
export function BookingCard({
  unitId,
  pricePerNight,
  maxGuests,
  currencyCode,
  averageRating,
  initialTrip,
  booked = [],
  access,
  className,
}: BookingCardProps) {
  const location = useLocation();
  const form = useBookingForm({ unitId, pricePerNight, maxGuests, currencyCode, initial: initialTrip, booked });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const money = useCallback((value: number) => formatPrice(value, currencyCode), [currencyCode]);

  const status: { tone: "good" | "bad"; text: string } | null = form.serverMessage && !form.unavailable
    ? { tone: "bad", text: form.serverMessage }
    : form.unavailable
      ? { tone: "bad", text: "Some of these nights are already booked. Try other dates." }
      : form.dateError
        ? { tone: "bad", text: form.dateError }
        : form.hasDates
          ? { tone: "good", text: "Good news — these dates are available." }
          : null;

  return (
    <section
      aria-labelledby="booking-card-title"
      className={cn("rounded-hero border border-border bg-surface p-5 shadow-float sm:p-6", className)}
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 id="booking-card-title" className="flex items-baseline gap-1.5">
          <span className="text-[28px] leading-none text-ink">{money(pricePerNight)}</span>
          <span className="font-body text-sm tracking-normal text-text">/ night</span>
        </h2>
        {averageRating !== undefined && (
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink">
            <Star className="size-3.5 fill-star text-star" aria-hidden="true" />
            {averageRating.toFixed(2)}
          </span>
        )}
      </div>

      <form onSubmit={form.handleSubmit} className="grid gap-4">
        <div className="overflow-hidden rounded-input border border-border-strong">
          <div className="grid grid-cols-2 divide-x divide-border-strong">
            <DateCell label="Check in" value={form.checkIn} active={calendarOpen && !form.checkIn} onClick={() => setCalendarOpen(true)} />
            <DateCell label="Check out" value={form.checkOut} active={calendarOpen && Boolean(form.checkIn) && !form.checkOut} onClick={() => setCalendarOpen(true)} />
          </div>
          <label className="relative grid gap-0.5 border-t border-border-strong px-3.5 py-2.5 transition-colors hover:bg-canvas">
            <span className="text-[10px] font-semibold tracking-wider text-ink uppercase">Guests</span>
            <span className="text-[13px] text-ink">{pluralize(form.guests, "guest")}</span>
            <Users className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-text" aria-hidden="true" />
            <select
              aria-label="Guests"
              value={form.guests}
              onChange={(event) => form.setGuests(Number(event.target.value))}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {Array.from({ length: Math.max(1, maxGuests) }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {pluralize(count, "guest")}
                </option>
              ))}
            </select>
          </label>
        </div>

        <AnimatePresence initial={false}>
          {calendarOpen && (
            <motion.div {...reveal} className="overflow-hidden">
              <div className="grid gap-3 rounded-card border border-border bg-canvas/60 p-3">
                <DateRangeCalendar
                  checkIn={form.checkIn}
                  checkOut={form.checkOut}
                  today={form.today}
                  booked={booked}
                  onChange={(range) => {
                    form.setDates(range);
                    if (range.checkOut) setCalendarOpen(false);
                  }}
                />
                <div className="flex justify-between">
                  <Button variant="ghost" size="sm" onClick={form.clearDates} disabled={!form.checkIn}>
                    Clear dates
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setCalendarOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false} mode="popLayout">
          {status && (
            <motion.p
              key={status.text}
              role={status.tone === "bad" ? "alert" : "status"}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "flex items-start gap-2 rounded-input px-3 py-2 text-xs leading-snug",
                status.tone === "good" ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
              )}
            >
              {status.tone === "good" ? (
                <Check className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              )}
              {status.text}
            </motion.p>
          )}
        </AnimatePresence>

        {form.priceError && (
          <p role="alert" className="text-xs text-danger">
            {form.priceError}
          </p>
        )}

        {access === "guest" && !form.hasDates ? (
          <Button variant="primary" size="lg" block onClick={() => setCalendarOpen(true)}>
            Check availability
          </Button>
        ) : access === "guest" ? (
          <Button type="submit" variant="primary" size="lg" block loading={form.isPending} disabled={!form.canSubmit}>
            {form.isPending ? "Reserving…" : "Reserve"}
          </Button>
        ) : access === "signed-out" ? (
          <ButtonLink to="/login" state={{ from: location }} variant="primary" size="lg" block>
            Log in to reserve
          </ButtonLink>
        ) : (
          <p className="rounded-input bg-sand-muted px-3 py-2.5 text-center text-[13px] text-text">
            {access === "owner" ? "This is your listing, so you can't book it." : "Admin accounts can't book stays."}
          </p>
        )}

        <p className="text-center text-xs text-muted">You won't be charged until the host confirms.</p>

        <AnimatePresence initial={false}>
          {form.hasDates && form.nights > 0 && (
            <motion.div {...reveal} className="overflow-hidden">
              <dl className="grid gap-3 pt-1 text-sm">
                <div className="flex justify-between text-text">
                  <dt>
                    {money(pricePerNight)} × {pluralize(form.nights, "night")}
                  </dt>
                  <dd>
                    <AnimatedNumber value={form.totalPrice} format={money} />
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-semibold text-ink">
                  <dt>Total</dt>
                  <dd>
                    <AnimatedNumber value={form.totalPrice} format={money} />
                  </dd>
                </div>
              </dl>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </section>
  );
}
