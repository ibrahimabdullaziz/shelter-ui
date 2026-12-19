import { SearchX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { CategoryChips } from "../components/features/home/CategoryChips";
import { FiltersModal } from "../components/features/home/FiltersModal";
import { HomeHero } from "../components/features/home/HomeHero";
import { HostCta } from "../components/features/home/HostCta";
import { useStaySearch } from "../components/features/home/useStaySearch";
import { UnitCard } from "../components/features/units/UnitCard";
import { UnitCardSkeleton } from "../components/features/units/UnitCardSkeleton";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Pagination } from "../components/ui/Pagination";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { useCatalog } from "../hooks/useCatalog";
import { useUnitsQuery } from "../hooks/useUnitsQuery";
import { cn } from "../lib/cn";
import { pluralize } from "../lib/format";
import { ease } from "../lib/motion";

const PAGE_SIZE = 12;

export default function UnitsPage() {
  const { search, update, clearFilters, tripQuery, activeFilterCount } = useStaySearch();
  const catalog = useCatalog();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const unitsQuery = useUnitsQuery({
    page: search.page,
    limit: PAGE_SIZE,
    cityId: search.cityId || undefined,
    categoryId: search.categoryId || undefined,
    minPrice: search.minPrice ? Number(search.minPrice) : undefined,
    maxPrice: search.maxPrice ? Number(search.maxPrice) : undefined,
  });

  const units = unitsQuery.data?.units ?? [];
  const meta = unitsQuery.data?.meta;
  // The API can't filter by guest count, so it's applied to the loaded page.
  const visibleUnits = search.guests
    ? units.filter((unit) => unit.maxGuests >= (search.guests ?? 0))
    : units;
  const hasFilters = activeFilterCount > 0 || Boolean(search.categoryId) || Boolean(search.guests);
  const totalPages = meta?.totalPages ?? (units.length < PAGE_SIZE ? search.page : search.page + 1);
  const categoryName = search.categoryId ? catalog.categoryName(search.categoryId) : undefined;
  const cityLabel = search.cityId ? catalog.locationLabel(search.cityId) : undefined;

  const goToPage = (page: number) => {
    update({ page });
    document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const heading = hasFilters
    ? [categoryName ? `${categoryName} stays` : "Stays", cityLabel && `in ${cityLabel}`]
        .filter(Boolean)
        .join(" ")
    : "New stays this season";

  // With a guest count the list is filtered here, so count what's shown.
  const resultLabel = unitsQuery.isLoading
    ? "Loading stays…"
    : search.guests
      ? `${pluralize(visibleUnits.length, "stay")} for ${pluralize(search.guests, "guest")}${totalPages > 1 ? " on this page" : ""}`
      : pluralize(meta?.total ?? visibleUnits.length, "stay");

  return (
    <main className="grid grid-cols-[minmax(0,1fr)] gap-14 pt-4 pb-4 sm:gap-20 sm:pt-6">
      <HomeHero
        cities={catalog.cities}
        totalStays={hasFilters ? undefined : meta?.total}
        search={search}
        onSearch={(values) => {
          update(values);
          document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      <section id="stays" aria-labelledby="stays-title" className="grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-8">
        <CategoryChips
          categories={catalog.categories}
          value={search.categoryId}
          onChange={(categoryId) => update({ categoryId })}
          filterCount={activeFilterCount}
          onOpenFilters={() => setFiltersOpen(true)}
        />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-1">
            <motion.h2
              key={heading}
              id="stays-title"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: ease.out }}
              className="text-[26px] text-ink sm:text-[28px]"
            >
              {heading}
            </motion.h2>
            <p className="text-sm text-text" aria-live="polite">
              {hasFilters
                ? resultLabel
                : "Handpicked by hosts who care, and easy to book."}
            </p>
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {/* One banner is enough when the whole service is down. */}
        {catalog.error && !unitsQuery.error && (
          <QueryErrorState error={catalog.error} onRetry={catalog.retry} />
        )}

        {unitsQuery.error ? (
          <QueryErrorState
            error={unitsQuery.error}
            onRetry={() => {
              void unitsQuery.refetch();
              if (catalog.error) catalog.retry();
            }}
          />
        ) : unitsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading stays">
            {Array.from({ length: 8 }, (_, index) => (
              <UnitCardSkeleton key={index} />
            ))}
          </div>
        ) : visibleUnits.length === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title={units.length ? "No stays for that many guests here" : "No stays match your search"}
            description={
              units.length
                ? "Try fewer guests, or look at the next page."
                : "Try another city or category, or widen your price range."
            }
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <motion.ul
            aria-label="Stays"
            className={cn(
              "grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
              unitsQuery.isPlaceholderData && "pointer-events-none opacity-60",
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleUnits.map((unit, index) => (
                <motion.li
                  key={unit.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 8) * 0.05, duration: 0.45, ease: ease.out } }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                >
                  <UnitCard
                    unit={unit}
                    locationLabel={catalog.locationLabel(unit.cityId)}
                    categoryName={catalog.categoryName(unit.categoryId)}
                    currencyCode={catalog.currencyCode(unit.currencyId)}
                    linkQuery={tripQuery}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}

        <Pagination
          page={search.page}
          totalPages={totalPages}
          onChange={goToPage}
          disabled={unitsQuery.isFetching}
          label="Stay result pages"
        />
      </section>

      <HostCta />

      <FiltersModal
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        cities={catalog.cities}
        initial={search}
        onApply={(values) => update(values)}
      />
    </main>
  );
}
