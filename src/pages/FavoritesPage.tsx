import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { listCategories, listCities, listCurrencies } from "../api/catalog";
import { UnitCard } from "../components/features/units/UnitCard";
import { UnitCardSkeleton } from "../components/features/units/UnitCardSkeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { useCatalog } from "../hooks/useCatalog";
import { useFavoriteUnitIds } from "../hooks/useFavorites";
import { unitQueryOptions } from "../hooks/useUnitsQuery";
import { ease } from "../lib/motion";
import { catalogKeys } from "../queries/catalogKeys";

/** One saved stay. Mounted per id, so removing an id animates its card out. */
function SavedStay({ id }: { id: string }) {
  const unitQuery = useQuery(unitQueryOptions(id));
  const { locationLabel, categoryName, currencyCode } = useCatalog();

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: ease.out } }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25, ease: ease.inOut } }}
    >
      {unitQuery.data ? (
        <UnitCard
          unit={unitQuery.data}
          locationLabel={locationLabel(unitQuery.data.cityId)}
          categoryName={categoryName(unitQuery.data.categoryId)}
          currencyCode={currencyCode(unitQuery.data.currencyId)}
        />
      ) : unitQuery.isError ? (
        <QueryErrorState error={unitQuery.error} onRetry={() => void unitQuery.refetch()} />
      ) : (
        <UnitCardSkeleton />
      )}
    </motion.div>
  );
}

export default function FavoritesPage() {
  const favoritesQuery = useFavoriteUnitIds(true);
  const citiesQuery = useQuery({ queryKey: catalogKeys.cities(), queryFn: listCities, staleTime: 5 * 60_000 });
  const categoriesQuery = useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  });
  const currenciesQuery = useQuery({
    queryKey: catalogKeys.currencies(),
    queryFn: listCurrencies,
    staleTime: 5 * 60_000,
  });
  const favoriteIds = favoritesQuery.data ?? [];
  const catalogError = citiesQuery.error ?? categoriesQuery.error ?? currenciesQuery.error;
  const retryCatalog = () =>
    void Promise.all([citiesQuery.refetch(), categoriesQuery.refetch(), currenciesQuery.refetch()]);

  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: ease.out } }}
        className="mb-8 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Your shortlist</p>
          <h1 className="mt-2 text-[34px] leading-tight text-ink sm:text-[42px]">Saved stays</h1>
          <p className="mt-2 max-w-xl text-[15px] text-text">Places you’ve kept close while deciding where to go.</p>
        </div>
        {!favoritesQuery.isLoading && !favoritesQuery.isError && (
          <span className="inline-flex h-8 items-center rounded-pill bg-sand px-3.5 text-[13px] font-semibold text-ink">
            {favoriteIds.length} {favoriteIds.length === 1 ? "stay" : "stays"}
          </span>
        )}
      </motion.header>

      {catalogError && <div className="mb-6"><QueryErrorState error={catalogError} onRetry={retryCatalog} /></div>}

      {favoritesQuery.isLoading ? (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading saved stays">
          {[0, 1, 2].map((item) => <UnitCardSkeleton key={item} />)}
        </div>
      ) : favoritesQuery.isError ? (
        <QueryErrorState error={favoritesQuery.error} onRetry={() => void favoritesQuery.refetch()} />
      ) : favoriteIds.length === 0 ? (
        <EmptyState
          icon={<Heart className="size-6" />}
          title="No favorites yet"
          description="Tap the heart on any stay and it will be collected here."
          action={<Link to="/" className="font-semibold text-primary">Explore stays</Link>}
        />
      ) : (
        <motion.div layout className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {favoriteIds.map((id) => (
              <SavedStay key={id} id={id} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </main>
  );
}
