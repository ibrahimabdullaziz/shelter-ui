import { ChevronLeft, Heart, MapPin, SearchX, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ErrorBoundary } from "../components/errors/ErrorBoundary";
import { BookingCard, type BookingAccess } from "../components/features/bookings/BookingCard";
import { BookingWidgetError } from "../components/features/bookings/BookingWidgetError";
import { UnitReviews } from "../components/features/reviews/UnitReviews";
import { Gallery } from "../components/features/units/Gallery";
import { Avatar } from "../components/ui/Avatar";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { Skeleton } from "../components/ui/Skeleton";
import { Tag } from "../components/ui/Tag";
import { CategoryIcon } from "../components/features/home/categoryIcon";
import { useCurrentUserQuery } from "../hooks/useAuthQueries";
import { useCatalog } from "../hooks/useCatalog";
import { useFavoriteToggle } from "../hooks/useFavoriteToggle";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useUnitReviews } from "../hooks/useUnitReviews";
import { useUnitAvailability, useUnitQuery } from "../hooks/useUnitsQuery";
import { cn } from "../lib/cn";
import { formatPrice, pluralize } from "../lib/format";
import { ease, fadeUp, spring } from "../lib/motion";
import { canActAsGuest } from "../lib/roles";
import { useAuthStore } from "../store/authStore";
import type { Unit } from "../types/api";

const LONG_DESCRIPTION = 520;

function BackLink() {
  const navigate = useNavigate();
  // Go back to the exact results (filters, page, scroll) when we came from them.
  const canGoBack = typeof window !== "undefined" && (window.history.state?.idx ?? 0) > 0;
  const classes =
    "inline-flex w-fit items-center gap-1 text-[13px] font-medium text-text transition-colors hover:text-ink";

  return canGoBack ? (
    <button type="button" onClick={() => navigate(-1)} className={classes}>
      <ChevronLeft className="size-4" aria-hidden="true" /> Back to stays
    </button>
  ) : (
    <Link to="/" className={classes}>
      <ChevronLeft className="size-4" aria-hidden="true" /> Back to stays
    </Link>
  );
}

function SaveButton({ unit }: { unit: Unit }) {
  const favorite = useFavoriteToggle(unit);
  if (!favorite.available) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={favorite.toggle}
      disabled={favorite.isPending}
      aria-pressed={favorite.isFavorite}
      icon={
        <motion.span
          key={String(favorite.isFavorite)}
          initial={favorite.isFavorite ? { scale: 0.3 } : false}
          animate={{ scale: 1 }}
          transition={spring.pop}
          className="grid"
        >
          <Heart
            className={cn("size-4", favorite.isFavorite && "fill-primary text-primary")}
            aria-hidden="true"
          />
        </motion.span>
      }
    >
      {favorite.isFavorite ? "Saved" : "Save"}
    </Button>
  );
}

function About({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > LONG_DESCRIPTION;
  const shown = isLong && !expanded ? `${text.slice(0, LONG_DESCRIPTION).trimEnd()}…` : text;
  const paragraphs = shown.split(/\n\s*\n|\r\n\s*\r\n/).filter(Boolean);

  return (
    <section aria-labelledby="about-title" className="grid gap-3">
      <h2 id="about-title" className="text-[22px] text-ink">About this place</h2>
      <motion.div layout transition={{ duration: 0.35, ease: ease.out }} className="grid gap-3 overflow-hidden">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="text-[15px] leading-relaxed whitespace-pre-line text-text">
            {paragraph}
          </p>
        ))}
      </motion.div>
      {isLong && (
        <Button variant="ghost" size="sm" className="-ml-3 justify-self-start" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </section>
  );
}

function DetailSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading stay" className="grid gap-6 pt-6">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-2/3 max-w-md" />
      <Skeleton className="h-4 w-1/2 max-w-sm" />
      <Skeleton className="aspect-[4/3] rounded-hero sm:aspect-[16/8]" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid content-start gap-4">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-80 rounded-hero max-lg:hidden" />
      </div>
    </main>
  );
}

export default function UnitDetailPage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const unitQuery = useUnitQuery(id);
  const availability = useUnitAvailability(id);
  const { averageRating, reviews } = useUnitReviews(id);
  const catalog = useCatalog();
  const { data: user } = useCurrentUserQuery();
  const isAuthenticated = useAuthStore((state) => state.authStatus === "authenticated");
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [sheetOpen, setSheetOpen] = useState(false);

  if (unitQuery.isLoading) return <DetailSkeleton />;

  const unit = unitQuery.data;
  if (unitQuery.error || !unit) {
    return (
      <main className="grid gap-6 pt-10">
        <BackLink />
        {unitQuery.error && (unitQuery.error as { response?: { status?: number } }).response?.status !== 404 ? (
          <QueryErrorState error={unitQuery.error} onRetry={() => void unitQuery.refetch()} />
        ) : (
          <EmptyState
            icon={<SearchX />}
            title="This stay isn't available"
            description="It may have been removed or paused by its host."
            action={<ButtonLink to="/" variant="primary">Explore other stays</ButtonLink>}
          />
        )}
      </main>
    );
  }

  const categoryName = unit.category?.name ?? catalog.categoryName(unit.categoryId);
  const location = catalog.locationLabel(unit.cityId) ?? unit.city?.name;
  const currencyCode = unit.currency?.code ?? catalog.currencyCode(unit.currencyId);
  const photos = unit.photos?.map((photo) => photo.url) ?? [];
  const access: BookingAccess = !isAuthenticated
    ? "signed-out"
    : user && unit.ownerId === user.id
      ? "owner"
      : canActAsGuest(user?.role)
        ? "guest"
        : "admin";
  const trip = {
    checkIn: params.get("checkIn") ?? undefined,
    checkOut: params.get("checkOut") ?? undefined,
    guests: Number(params.get("guests")) || undefined,
  };

  const bookingCard = (
    <ErrorBoundary
      resetKeys={[unit.id]}
      fallback={({ resetErrorBoundary }) => <BookingWidgetError onRetry={resetErrorBoundary} />}
    >
      <BookingCard
        unitId={unit.id}
        pricePerNight={unit.pricePerNight}
        maxGuests={unit.maxGuests}
        currencyCode={currencyCode}
        averageRating={averageRating}
        initialTrip={trip}
        booked={availability.data}
        access={access}
        className={cn(!isDesktop && "border-0 shadow-none")}
      />
    </ErrorBoundary>
  );

  return (
    <main className="grid gap-6 pt-6 pb-28 lg:pb-4">
      <BackLink />

      <motion.header variants={fadeUp} initial="initial" animate="animate" className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-[30px] leading-tight text-ink sm:text-[36px]">{unit.title}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-text">
            {averageRating !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5 fill-star text-star" aria-hidden="true" />
                <span className="font-semibold text-ink">{averageRating.toFixed(2)}</span>
                <a href="#reviews-title" className="underline-offset-2 hover:underline">
                  · {pluralize(reviews.length, "review")}
                </a>
              </span>
            )}
            {location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {location}
              </span>
            )}
            {categoryName && <Tag icon={<CategoryIcon name={categoryName} className="size-3" />}>{categoryName}</Tag>}
          </div>
        </div>
        <SaveButton unit={unit} />
      </motion.header>

      <Gallery images={photos} alt={unit.title} />

      <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <div className="grid content-start gap-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: ease.out }}
            className="flex items-center justify-between gap-4 border-b border-border pb-8"
          >
            <div className="grid gap-1">
              <h2 className="text-xl text-ink">
                {categoryName ? `Entire ${categoryName.toLowerCase()}` : "Entire place"}
                {unit.owner?.firstName && ` hosted by ${unit.owner.firstName}`}
              </h2>
              <p className="text-[13px] text-text">Up to {pluralize(unit.maxGuests, "guest")}</p>
            </div>
            {unit.owner && (
              <Avatar firstName={unit.owner.firstName} lastName={unit.owner.lastName} tone="olive" size="lg" />
            )}
          </motion.div>

          <div className="border-b border-border pb-8">
            <About text={unit.description} />
          </div>

          <UnitReviews unitId={unit.id} />
        </div>

        {isDesktop && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.6, ease: ease.out }}
            className="self-start lg:sticky lg:top-24"
          >
            {bookingCard}
          </motion.aside>
        )}
      </div>

      {/* Phones and tablets: a bar pinned to the bottom opens the booking sheet. */}
      <AnimatePresence>
        {!isDesktop && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ ...spring.soft, delay: 0.3 }}
            className="fixed inset-x-0 bottom-0 z-[90] border-t border-border bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_rgb(43_30_23/0.08)] backdrop-blur-md"
          >
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
              <p className="grid leading-tight">
                <span>
                  <span className="font-display text-xl text-ink">{formatPrice(unit.pricePerNight, currencyCode)}</span>{" "}
                  <span className="text-[13px] text-text">/ night</span>
                </span>
                {averageRating !== undefined && (
                  <span className="inline-flex items-center gap-1 text-xs text-text">
                    <Star className="size-3 fill-star text-star" aria-hidden="true" />
                    {averageRating.toFixed(2)} · {pluralize(reviews.length, "review")}
                  </span>
                )}
              </p>
              <Button variant="primary" onClick={() => setSheetOpen(true)}>
                {access === "guest" ? "Reserve" : "See booking"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isDesktop && (
        <Modal isOpen={sheetOpen} onClose={() => setSheetOpen(false)} sheet title="Book this stay">
          {bookingCard}
        </Modal>
      )}
    </main>
  );
}
