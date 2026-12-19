import { useQuery } from "@tanstack/react-query";
import { getUnitReviews } from "../api/reviews";
import { reviewKeys } from "../queries/reviewKeys";

/** Reviews for one stay (newest first) and their average, shared across the page. */
export function useUnitReviews(unitId: string) {
  const query = useQuery({
    queryKey: reviewKeys.byUnit(unitId),
    queryFn: () => getUnitReviews(unitId),
    enabled: Boolean(unitId),
    staleTime: 30_000,
  });
  const reviews = query.data?.reviews ?? [];
  const average = query.data?.avgRating?._avg?.rating;

  return {
    ...query,
    reviews,
    averageRating: reviews.length && typeof average === "number" ? average : undefined,
  };
}
