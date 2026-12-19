import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getUnit, getUnitAvailability, listUnits } from "../api/units";
import { normalizeRanges } from "../lib/availability";
import type { UnitFilters } from "../types/api";
import { unitKeys } from "../queries/unitKeys";

export const unitsQueryKeys = unitKeys;

export function unitQueryOptions(id: string) {
  return {
    queryKey: unitKeys.detail(id),
    queryFn: () => getUnit(id),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: false,
  } as const;
}

export function useUnitsQuery(filters: UnitFilters) {
  return useQuery({
    queryKey: unitKeys.list(filters),
    queryFn: () => listUnits(filters),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    // Keep showing the current results while the next page or filter loads.
    placeholderData: keepPreviousData,
  });
}

export function useUnitQuery(id: string) {
  return useQuery({
    ...unitQueryOptions(id),
    enabled: Boolean(id),
  });
}

/** Booked ranges for the next year, as "YYYY-MM-DD" pairs. */
export function useUnitAvailability(id: string) {
  return useQuery({
    queryKey: unitKeys.availability(id),
    queryFn: () => getUnitAvailability(id),
    select: (availability) => normalizeRanges(availability.bookedRanges),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}
