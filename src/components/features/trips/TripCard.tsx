import { AnimatePresence, motion } from "motion/react";
import { House, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../../lib/format";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { ease } from "../../../lib/motion";
import type { Booking } from "../../../types/api";
import { Button } from "../../ui/Button";
import { Tag } from "../../ui/Tag";
import { toast } from "../../ui/toastStore";
import { BookingStatusBadge } from "../bookings/BookingStatusBadge";
import { calculateBookingPrice, formatBookingDate } from "../bookings/bookingDateUtils";
import { useBookingActions } from "../bookings/useBookingActions";
import type { TripTab } from "../../../lib/tripStatus";
import { CancelTripDialog, ChangeDatesDialog, ReviewTripDialog } from "./TripDialogs";

interface TripCardProps {
  booking: Booking;
  tab: TripTab;
  /** Guests manage their own trips; hosts act on requests for their units. */
  mode: "guest" | "host";
  currencyCode?: string;
  locationLabel?: string;
}

type Dialog = "cancel" | "dates" | "review" | null;

function TripThumb({ src, alt }: { src?: string; alt: string }) {
  if (!src) {
    return (
      <div aria-hidden="true" className="grid size-full place-items-center bg-sand text-primary">
        <House className="size-7" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />;
}

/** One booking as a row: photo, title, status, dates, price, and the actions its status allows. */
export function TripCard({ booking, tab, mode, currencyCode, locationLabel }: TripCardProps) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reviewed, setReviewed] = useState(false);
  const unit = booking.unit;
  const title = unit?.title ?? "Unit details unavailable";
  const photo = unit?.photos?.[0]?.url;
  const total = formatPrice(Number(booking.totalPrice), currencyCode);
  const { nights } = calculateBookingPrice(booking.checkIn, booking.checkOut, 0);
  const pricePerNight = Number(unit?.pricePerNight ?? 0);
  const canChange = mode === "guest" && booking.status === "PENDING" && tab === "upcoming";
  const canCancel = mode === "guest" && booking.status === "PENDING" && tab === "upcoming";
  const canReview =
    mode === "guest" && tab === "past" && !reviewed && (booking.status === "COMPLETED" || booking.status === "CONFIRMED");

  const hostActions = useBookingActions(booking.id, booking.status, "host");

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: ease.out } }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="grid gap-4 rounded-hero border border-border bg-surface p-4 shadow-card sm:grid-cols-[152px_minmax(0,1fr)] sm:p-5"
    >
      <div className="aspect-[4/3] overflow-hidden rounded-media bg-sand sm:aspect-auto sm:h-full sm:min-h-32">
        <TripThumb src={photo} alt={title} />
      </div>

      <div className="grid min-w-0 content-start gap-3">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            {mode === "host" && booking.guest && (
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                Request from {booking.guest.firstName} {booking.guest.lastName}
              </p>
            )}
            <h3 className="text-xl leading-snug text-ink">
              {unit ? (
                <Link to={`/units/${booking.unitId}`} className="hover:text-primary-strong">
                  {title}
                </Link>
              ) : (
                title
              )}
            </h3>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>

        <p className="text-sm text-text">
          {formatBookingDate(booking.checkIn)} → {formatBookingDate(booking.checkOut)}
          <span className="mx-1.5 text-muted">·</span>
          {nights} {nights === 1 ? "night" : "nights"}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-text">
          {locationLabel && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              {locationLabel}
            </span>
          )}
          <span className="font-semibold text-ink">{total}</span>
          {booking.guests ? <Tag>{booking.guests} {booking.guests === 1 ? "guest" : "guests"}</Tag> : null}
          {reviewed && <Tag>Review posted</Tag>}
        </div>

        <AnimatePresence initial={false}>
          {(canChange || canCancel || canReview || (mode === "host" && hostActions.availableActions.length > 0)) && (
            <motion.div
              key="actions"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: ease.out }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {canChange && (
                  <Button variant="outline" size="sm" onClick={() => setDialog("dates")}>
                    Change dates
                  </Button>
                )}
                {canCancel && (
                  <Button variant="ghost" size="sm" onClick={() => setDialog("cancel")}>
                    Cancel booking
                  </Button>
                )}
                {canReview && (
                  <Button variant="primary" size="sm" onClick={() => setDialog("review")}>
                    Leave a review
                  </Button>
                )}
                {mode === "host" &&
                  hostActions.availableActions.map((action) => (
                    <Button
                      key={action}
                      variant={action === "confirm" ? "primary" : "danger"}
                      size="sm"
                      disabled={hostActions.isPending}
                      onClick={() => hostActions.runAction(action)}
                    >
                      {action === "confirm" ? "Confirm" : "Reject"}
                    </Button>
                  ))}
              </div>
              {hostActions.error != null && (
                <p role="alert" className="pt-2 text-sm text-danger">
                  {getApiErrorMessage(hostActions.error)}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {dialog === "cancel" && <CancelTripDialog booking={booking} onClose={() => setDialog(null)} />}
      {dialog === "dates" && (
        <ChangeDatesDialog
          booking={booking}
          pricePerNight={pricePerNight}
          currencyCode={currencyCode}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "review" && (
        <ReviewTripDialog
          unitId={booking.unitId}
          title={title}
          onPosted={() => {
            setReviewed(true);
            toast.info("Thanks for sharing how it went.");
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </motion.article>
  );
}
