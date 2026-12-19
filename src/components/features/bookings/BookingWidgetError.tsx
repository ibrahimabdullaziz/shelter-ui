import { CircleAlert } from "lucide-react";
import { Button, ButtonLink } from "../../ui/Button";

interface BookingWidgetErrorProps {
  onRetry: () => void;
}

/** Shown in place of the booking card if it crashes; the rest of the page keeps working. */
export function BookingWidgetError({ onRetry }: BookingWidgetErrorProps) {
  return (
    <section
      role="alert"
      className="grid gap-3 rounded-hero border border-border bg-surface p-6 shadow-float"
    >
      <CircleAlert className="size-6 text-danger" aria-hidden="true" />
      <h2 className="text-xl text-ink">Booking is unavailable</h2>
      <p className="text-sm leading-relaxed text-text">
        Something went wrong in the booking form. The rest of the listing still works.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" size="sm" onClick={onRetry}>
          Try again
        </Button>
        <ButtonLink to="/bookings" variant="ghost" size="sm">
          View your trips
        </ButtonLink>
      </div>
    </section>
  );
}
