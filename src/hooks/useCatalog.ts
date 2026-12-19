import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  listCategories,
  listCities,
  listCountries,
  listCurrencies,
} from "../api/catalog";
import { catalogKeys } from "../queries/catalogKeys";

const CATALOG_STALE_TIME = 5 * 60_000;

/**
 * Cities, countries, categories and currencies, plus lookups by id.
 * They rarely change, so they're cached for five minutes and shared app-wide.
 */
export function useCatalog() {
  const cities = useQuery({ queryKey: catalogKeys.cities(), queryFn: listCities, staleTime: CATALOG_STALE_TIME });
  const countries = useQuery({ queryKey: catalogKeys.countries(), queryFn: listCountries, staleTime: CATALOG_STALE_TIME });
  const categories = useQuery({ queryKey: catalogKeys.categories(), queryFn: listCategories, staleTime: CATALOG_STALE_TIME });
  const currencies = useQuery({ queryKey: catalogKeys.currencies(), queryFn: listCurrencies, staleTime: CATALOG_STALE_TIME });

  const lookups = useMemo(() => {
    const countryById = new Map((countries.data ?? []).map((country) => [country.id, country]));
    const cityById = new Map((cities.data ?? []).map((city) => [city.id, city]));
    const categoryById = new Map((categories.data ?? []).map((category) => [category.id, category]));
    const currencyById = new Map((currencies.data ?? []).map((currency) => [currency.id, currency]));

    return {
      /** "La Marsa, Tunisia", or just the city if the country isn't known. */
      locationLabel: (cityId: string) => {
        const city = cityById.get(cityId);
        if (!city) return undefined;
        const country = countryById.get(city.countryId);
        return country ? `${city.name}, ${country.name}` : city.name;
      },
      categoryName: (categoryId: string) => categoryById.get(categoryId)?.name,
      currencyCode: (currencyId: string) => currencyById.get(currencyId)?.code,
    };
  }, [cities.data, countries.data, categories.data, currencies.data]);

  // Countries only improve labels, so their failure isn't shown as an error.
  const error = cities.error ?? categories.error ?? currencies.error;

  return {
    cities: cities.data ?? [],
    categories: categories.data ?? [],
    ...lookups,
    error,
    retry: () => {
      void cities.refetch();
      void categories.refetch();
      void currencies.refetch();
    },
  };
}
