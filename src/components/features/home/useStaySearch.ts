import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export interface StaySearch {
  page: number;
  cityId: string;
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  checkIn: string;
  checkOut: string;
  guests: number | undefined;
}

type SearchPatch = Partial<Record<Exclude<keyof StaySearch, "page" | "guests">, string>> & {
  page?: number;
  guests?: number;
};

/** Trip details forwarded to the listing page so the booking card is prefilled. */
export const TRIP_PARAMS = ["checkIn", "checkOut", "guests"] as const;

/**
 * Search and filter state for the Home page, kept in the URL so it survives
 * reloads, can be shared, and works with back/forward.
 */
export function useStaySearch() {
  const [params, setParams] = useSearchParams();

  const pageParam = Number(params.get("page") ?? "1");
  const guestsParam = Number(params.get("guests"));

  const search: StaySearch = {
    page: Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1,
    cityId: params.get("cityId") ?? "",
    categoryId: params.get("categoryId") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    checkIn: params.get("checkIn") ?? "",
    checkOut: params.get("checkOut") ?? "",
    guests: Number.isInteger(guestsParam) && guestsParam > 0 ? guestsParam : undefined,
  };

  /** Applies changes; anything but a page change goes back to page 1. */
  const update = useCallback(
    (patch: SearchPatch) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === "" || value === null) next.delete(key);
            else next.set(key, String(value));
          }
          if (!("page" in patch)) next.delete("page");
          if (next.get("page") === "1") next.delete("page");
          return next;
        },
        { preventScrollReset: true },
      );
    },
    [setParams],
  );

  const clearFilters = useCallback(
    () => update({ cityId: "", categoryId: "", minPrice: "", maxPrice: "", guests: undefined }),
    [update],
  );

  /** Query string to append to listing links (`?checkIn=…&guests=…`). */
  const tripQuery = (() => {
    const trip = new URLSearchParams();
    for (const key of TRIP_PARAMS) {
      const value = params.get(key);
      if (value) trip.set(key, value);
    }
    const query = trip.toString();
    return query ? `?${query}` : "";
  })();

  const activeFilterCount = [search.cityId, search.minPrice, search.maxPrice].filter(Boolean).length;

  return { search, update, clearFilters, tripQuery, activeFilterCount };
}
