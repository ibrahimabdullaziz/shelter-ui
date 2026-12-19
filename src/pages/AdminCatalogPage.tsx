import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, type ReactNode } from "react";
import {
  createCategory,
  createCity,
  createCountry,
  createCurrency,
  listCategories,
  listCities,
  listCountries,
  listCurrencies,
} from "../api/catalog";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Input, Select } from "../components/ui/Field";
import { QueryErrorState } from "../components/ui/QueryErrorState";
import { toast } from "../components/ui/toastStore";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import { catalogKeys } from "../queries/catalogKeys";

interface CatalogFormProps {
  title: string;
  error: unknown;
  isPending: boolean;
  submitLabel: string;
  disabled?: boolean;
  onSubmit: (formData: FormData, form: HTMLFormElement) => void;
  children: ReactNode;
  items: Array<{ id: string; label: string }>;
}

/** One catalog: a form to add an entry, and the entries that already exist. */
function CatalogForm({
  title,
  error,
  isPending,
  submitLabel,
  disabled = false,
  onSubmit,
  children,
  items,
}: CatalogFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget), event.currentTarget);
  };

  return (
    <Card aria-labelledby={`${title}-title`} className="grid content-start gap-5 p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={`${title}-title`} className="text-xl text-ink">
          {title}
        </h2>
        <span className="text-xs text-muted">{items.length} saved</span>
      </div>
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <Alert>{error != null ? getApiErrorMessage(error) : null}</Alert>
        {children}
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm" loading={isPending} disabled={disabled}>
            {submitLabel}
          </Button>
        </div>
      </form>
      {items.length > 0 ? (
        <ul className="flex flex-wrap gap-2 border-t border-border pt-4" aria-label={`Existing ${title.toLowerCase()}`}>
          {items.map((item) => (
            <li key={item.id} className="rounded-pill bg-sand px-3 py-1 text-xs font-medium text-ink">
              {item.label}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-border pt-4 text-xs text-muted">Nothing added yet.</p>
      )}
    </Card>
  );
}

function readField(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export default function AdminCatalogPage() {
  const queryClient = useQueryClient();
  const countriesQuery = useQuery({ queryKey: catalogKeys.countries(), queryFn: listCountries, staleTime: 5 * 60_000 });
  const citiesQuery = useQuery({ queryKey: catalogKeys.cities(), queryFn: listCities, staleTime: 5 * 60_000 });
  const currenciesQuery = useQuery({ queryKey: catalogKeys.currencies(), queryFn: listCurrencies, staleTime: 5 * 60_000 });
  const categoriesQuery = useQuery({ queryKey: catalogKeys.categories(), queryFn: listCategories, staleTime: 5 * 60_000 });

  const countryMutation = useMutation({
    mutationFn: createCountry,
    onSuccess: () => {
      toast.success("Country added.");
      return queryClient.invalidateQueries({ queryKey: catalogKeys.countries() });
    },
  });
  const cityMutation = useMutation({
    mutationFn: createCity,
    onSuccess: () => {
      toast.success("City added.");
      return queryClient.invalidateQueries({ queryKey: catalogKeys.cities() });
    },
  });
  const currencyMutation = useMutation({
    mutationFn: createCurrency,
    onSuccess: () => {
      toast.success("Currency added.");
      return queryClient.invalidateQueries({ queryKey: catalogKeys.currencies() });
    },
  });
  const categoryMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success("Category added.");
      return queryClient.invalidateQueries({ queryKey: catalogKeys.categories() });
    },
  });

  const catalogError = countriesQuery.error ?? citiesQuery.error ?? currenciesQuery.error ?? categoriesQuery.error;
  const retryCatalogs = () =>
    void Promise.all([countriesQuery.refetch(), citiesQuery.refetch(), currenciesQuery.refetch(), categoriesQuery.refetch()]);

  return (
    <main className="mx-auto w-full max-w-[1120px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
      <header className="mb-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Administration</p>
        <h1 className="mt-2 text-[34px] leading-tight text-ink sm:text-[42px]">Catalogs</h1>
        <p className="mt-2 max-w-xl text-[15px] text-text">Add the countries, cities, currencies and categories guests and hosts choose from.</p>
      </header>

      {catalogError && (
        <div className="mb-6">
          <QueryErrorState error={catalogError} onRetry={retryCatalogs} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <CatalogForm
          title="Countries"
          error={countryMutation.error}
          isPending={countryMutation.isPending}
          submitLabel="Add country"
          items={(countriesQuery.data ?? []).map(({ id, name, code }) => ({ id, label: `${name} · ${code}` }))}
          onSubmit={(formData, form) => {
            countryMutation.mutate(
              { name: readField(formData, "name"), code: readField(formData, "code") },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <Field label="Country name" htmlFor="admin-country-name">
            <Input id="admin-country-name" name="name" minLength={3} required />
          </Field>
          <Field label="Country code" htmlFor="admin-country-code">
            <Input id="admin-country-code" name="code" required />
          </Field>
        </CatalogForm>

        <CatalogForm
          title="Cities"
          error={cityMutation.error}
          isPending={cityMutation.isPending}
          submitLabel="Add city"
          disabled={!countriesQuery.data?.length}
          items={(citiesQuery.data ?? []).map(({ id, name }) => ({ id, label: name }))}
          onSubmit={(formData, form) => {
            cityMutation.mutate(
              { name: readField(formData, "name"), countryId: readField(formData, "countryId") },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <Field label="City name" htmlFor="admin-city-name">
            <Input id="admin-city-name" name="name" minLength={3} required />
          </Field>
          <Field label="Country" htmlFor="admin-city-country">
            <Select id="admin-city-country" name="countryId" required defaultValue="">
              <option value="" disabled>
                Select a country
              </option>
              {(countriesQuery.data ?? []).map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </Select>
          </Field>
        </CatalogForm>

        <CatalogForm
          title="Currencies"
          error={currencyMutation.error}
          isPending={currencyMutation.isPending}
          submitLabel="Add currency"
          items={(currenciesQuery.data ?? []).map(({ id, code, symbol }) => ({
            id,
            label: symbol ? `${code} · ${symbol}` : code,
          }))}
          onSubmit={(formData, form) => {
            currencyMutation.mutate(
              { code: readField(formData, "code"), symbol: readField(formData, "symbol") },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <Field label="Currency code" htmlFor="admin-currency-code">
            <Input id="admin-currency-code" name="code" required />
          </Field>
          <Field label="Symbol" htmlFor="admin-currency-symbol">
            <Input id="admin-currency-symbol" name="symbol" required />
          </Field>
        </CatalogForm>

        <CatalogForm
          title="Categories"
          error={categoryMutation.error}
          isPending={categoryMutation.isPending}
          submitLabel="Add category"
          items={(categoriesQuery.data ?? []).map(({ id, name }) => ({ id, label: name }))}
          onSubmit={(formData, form) => {
            categoryMutation.mutate({ name: readField(formData, "name") }, { onSuccess: () => form.reset() });
          }}
        >
          <Field label="Category name" htmlFor="admin-category-name">
            <Input id="admin-category-name" name="name" minLength={3} required />
          </Field>
        </CatalogForm>
      </div>
    </main>
  );
}
