import { useIsMutating } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "../components/ui/toastStore";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import { canActAsGuest } from "../lib/roles";
import { useAuthStore } from "../store/authStore";
import type { Unit } from "../types/api";
import { useCurrentUserQuery } from "./useAuthQueries";
import {
  favoriteQueryKeys,
  useFavoriteUnitIds,
  useToggleFavoriteMutation,
} from "./useFavorites";

/**
 * Save/unsave one stay. Signed-out visitors are sent to log in first.
 * `available` is false for admins and for the host's own listing.
 */
export function useFavoriteToggle(unit: Pick<Unit, "id" | "ownerId">) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.authStatus === "authenticated");
  const { data: user } = useCurrentUserQuery();
  const canFavorite = canActAsGuest(user?.role);
  const favoritesQuery = useFavoriteUnitIds(isAuthenticated && canFavorite);
  const mutation = useToggleFavoriteMutation();
  const isPending =
    useIsMutating({
      mutationKey: favoriteQueryKeys.toggle(),
      predicate: (m) => (m.state.variables as { unitId?: string } | undefined)?.unitId === unit.id,
    }) > 0;
  const isFavorite = favoritesQuery.data?.includes(unit.id) ?? false;

  const toggle = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    mutation.mutate(
      { unitId: unit.id, isFavorite },
      {
        onSuccess: () => toast.success(isFavorite ? "Removed from favorites" : "Saved to favorites"),
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  return {
    available: !isAuthenticated || (canFavorite && unit.ownerId !== user?.id),
    isAuthenticated,
    isFavorite,
    isPending,
    toggle,
  };
}
