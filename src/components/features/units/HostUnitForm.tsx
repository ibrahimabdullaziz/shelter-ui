import { useState, type FormEvent } from "react";
import { Button } from "../../ui/Button";
import { Alert } from "../../ui/Alert";
import { Field, Input, Select, Textarea } from "../../ui/Field";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import type { Category, City, CreateUnitPayload, Currency, Unit } from "../../../types/api";

interface HostUnitFormProps {
  unit?: Unit;
  cities: City[];
  categories: Category[];
  currencies: Currency[];
  catalogsLoading: boolean;
  catalogsReady: boolean;
  catalogsHaveError: boolean;
  isPending: boolean;
  error: unknown;
  onRetryCatalogs: () => void;
  onSubmit: (payload: CreateUnitPayload) => void;
  onCancel: () => void;
}

/** Keeps a saved value selectable even if its option list no longer has it. */
function withCurrent<T extends { id: string }>(items: T[], currentId: string | undefined, label: string) {
  if (!currentId || items.some((item) => item.id === currentId)) return null;
  return { id: currentId, label };
}

export function HostUnitForm({
  unit,
  cities,
  categories,
  currencies,
  catalogsLoading,
  catalogsReady,
  catalogsHaveError,
  isPending,
  error,
  onRetryCatalogs,
  onSubmit,
  onCancel,
}: HostUnitFormProps) {
  const [cityId, setCityId] = useState(unit?.cityId ?? "");
  const [categoryId, setCategoryId] = useState(unit?.categoryId ?? "");
  const [currencyId, setCurrencyId] = useState(unit?.currencyId ?? "");
  const missingCity = withCurrent(cities, unit?.cityId, "Current city (unavailable)");
  const missingCategory = withCurrent(categories, unit?.categoryId, "Current category (unavailable)");
  const missingCurrency = withCurrent(currencies, unit?.currencyId, "Current currency (unavailable)");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    onSubmit({
      title: String(values.get("title") ?? "").trim(),
      description: String(values.get("description") ?? "").trim(),
      pricePerNight: Number(values.get("pricePerNight")),
      maxGuests: Number(values.get("maxGuests")),
      cityId: String(values.get("cityId") ?? ""),
      categoryId: String(values.get("categoryId") ?? ""),
      currencyId: String(values.get("currencyId") ?? ""),
    });
  };

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      {catalogsLoading && (
        <p role="status" className="text-sm text-text">
          Loading form options…
        </p>
      )}
      {catalogsHaveError && (
        <Alert>
          Some form options couldn’t be loaded.{" "}
          <button type="button" onClick={onRetryCatalogs} className="font-semibold underline">
            Try again
          </button>
        </Alert>
      )}
      <Alert>{error != null ? getApiErrorMessage(error) : null}</Alert>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" htmlFor="unit-title" className="sm:col-span-2">
          <Input id="unit-title" name="title" required placeholder="Sunset villa with pool" defaultValue={unit?.title ?? ""} />
        </Field>
        <Field label="Price per night" htmlFor="unit-price">
          <Input
            id="unit-price"
            name="pricePerNight"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={unit?.pricePerNight ?? ""}
          />
        </Field>
        <Field label="Maximum guests" htmlFor="unit-guests">
          <Input id="unit-guests" name="maxGuests" type="number" min="1" step="1" required defaultValue={unit?.maxGuests ?? ""} />
        </Field>
        <Field label="City" htmlFor="unit-city">
          <Select id="unit-city" name="cityId" required value={cityId} onChange={(event) => setCityId(event.target.value)}>
            <option value="" disabled>
              Select a city
            </option>
            {missingCity && <option value={missingCity.id}>{missingCity.label}</option>}
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Category" htmlFor="unit-category">
          <Select
            id="unit-category"
            name="categoryId"
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="" disabled>
              Select a category
            </option>
            {missingCategory && <option value={missingCategory.id}>{missingCategory.label}</option>}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Currency" htmlFor="unit-currency" className="sm:col-span-2">
          <Select
            id="unit-currency"
            name="currencyId"
            required
            value={currencyId}
            onChange={(event) => setCurrencyId(event.target.value)}
          >
            <option value="" disabled>
              Select a currency
            </option>
            {missingCurrency && <option value={missingCurrency.id}>{missingCurrency.label}</option>}
            {currencies.map((currency) => (
              <option key={currency.id} value={currency.id}>
                {currency.code} — {currency.symbol ?? currency.name ?? currency.code}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Description" htmlFor="unit-description" className="sm:col-span-2">
          <Textarea
            id="unit-description"
            name="description"
            required
            rows={5}
            placeholder="What makes this place feel like home?"
            defaultValue={unit?.description ?? ""}
          />
        </Field>
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-border pt-5">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" loading={isPending} disabled={!catalogsReady}>
          {unit ? "Save changes" : "Create place"}
        </Button>
      </div>
    </form>
  );
}
