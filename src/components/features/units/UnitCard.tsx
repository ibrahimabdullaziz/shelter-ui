import { Heart, ImageOff } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { useFavoriteToggle } from "../../../hooks/useFavoriteToggle";
import { cn } from "../../../lib/cn";
import { formatPrice, pluralize } from "../../../lib/format";
import { spring } from "../../../lib/motion";
import type { Unit } from "../../../types/api";
import { Tag } from "../../ui/Tag";

interface UnitCardProps {
  unit: Unit;
  /** "La Marsa, Tunisia" */
  locationLabel?: string;
  categoryName?: string;
  currencyCode?: string;
  /** Trip details to forward to the listing page (`?checkIn=…`). */
  linkQuery?: string;
}

function FavoriteButton({ unit }: { unit: Unit }) {
  const { available, isAuthenticated, isFavorite, isPending, toggle } = useFavoriteToggle(unit);
  if (!available) return null;

  return (
    <motion.button
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Remove ${unit.title} from favorites` : `Save ${unit.title} to favorites`}
      title={isAuthenticated ? undefined : "Log in to save stays"}
      whileTap={{ scale: 0.85 }}
      className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-white/95 shadow-card backdrop-blur transition-transform duration-200 hover:scale-105"
    >
      <motion.span
        key={String(isFavorite)}
        initial={isFavorite ? { scale: 0.4 } : false}
        animate={{ scale: 1 }}
        transition={spring.pop}
        className="grid"
      >
        <Heart
          aria-hidden="true"
          className={cn(
            "size-[18px] transition-colors duration-200",
            isFavorite ? "fill-primary text-primary" : "text-ink",
          )}
        />
      </motion.span>
    </motion.button>
  );
}

export function UnitCard({
  unit,
  locationLabel,
  categoryName,
  currencyCode,
  linkQuery = "",
}: UnitCardProps) {
  const cover = unit.photos?.[0];

  return (
    <article className="group relative">
      <div className="relative">
        <Link
          to={`/units/${unit.id}${linkQuery}`}
          className="block overflow-hidden rounded-media bg-sand focus-visible:outline-offset-4"
          aria-label={unit.title}
        >
          <div className="aspect-square overflow-hidden">
            {cover ? (
              <img
                src={cover.url}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105"
              />
            ) : (
              <div className="grid size-full place-items-center text-muted">
                <ImageOff className="size-8" aria-hidden="true" />
                <span className="sr-only">No photo yet</span>
              </div>
            )}
          </div>
        </Link>
        {categoryName && (
          <Tag variant="photo" className="pointer-events-none absolute top-3 left-3">
            {categoryName}
          </Tag>
        )}
        <FavoriteButton unit={unit} />
      </div>

      <Link to={`/units/${unit.id}${linkQuery}`} className="mt-3 grid gap-0.5" tabIndex={-1}>
        <h3 className="truncate font-body text-[15px] font-semibold tracking-normal text-ink">
          {unit.title}
        </h3>
        {locationLabel && <p className="truncate text-[13px] text-text">{locationLabel}</p>}
        <p className="text-[13px] text-text">Up to {pluralize(unit.maxGuests, "guest")}</p>
        <p className="mt-1 text-[13px] text-text">
          <span className="text-[15px] font-semibold text-ink">
            {formatPrice(unit.pricePerNight, currencyCode)}
          </span>{" "}
          / night
        </p>
      </Link>
    </article>
  );
}
