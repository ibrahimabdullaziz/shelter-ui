import { DollarSign, MapPin } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { City } from "../../../types/api";
import { Button } from "../../ui/Button";
import { Field, Input, Select } from "../../ui/Field";
import { describedBy } from "../../ui/fieldUtils";
import { Modal } from "../../ui/Modal";
import type { StaySearch } from "./useStaySearch";

export interface FilterValues {
  cityId: string;
  minPrice: string;
  maxPrice: string;
}

interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  cities: City[];
  initial: Pick<StaySearch, "cityId" | "minPrice" | "maxPrice">;
  onApply: (values: FilterValues) => void;
}

function FiltersForm({
  cities,
  initial,
  onApply,
  onClose,
}: Omit<FiltersModalProps, "isOpen">) {
  const [values, setValues] = useState<FilterValues>(initial);
  const min = values.minPrice === "" ? undefined : Number(values.minPrice);
  const max = values.maxPrice === "" ? undefined : Number(values.maxPrice);
  const rangeError =
    min !== undefined && max !== undefined && min > max
      ? "The maximum must be at least the minimum."
      : undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (rangeError) return;
    onApply(values);
    onClose();
  };

  return (
    <form onSubmit={submit} className="grid gap-6 px-6 py-6" id="stay-filters">
      <Field label="City" htmlFor="filter-city">
        <Select
          id="filter-city"
          icon={<MapPin />}
          value={values.cityId}
          onChange={(event) => setValues({ ...values, cityId: event.target.value })}
        >
          <option value="">All cities</option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </Select>
      </Field>

      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[13px] font-medium text-ink">Price per night</legend>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Minimum" htmlFor="filter-min">
            <Input
              id="filter-min"
              type="number"
              inputMode="decimal"
              min={0}
              icon={<DollarSign />}
              placeholder="0"
              value={values.minPrice}
              onChange={(event) => setValues({ ...values, minPrice: event.target.value })}
            />
          </Field>
          <Field label="Maximum" htmlFor="filter-max" error={rangeError}>
            <Input
              id="filter-max"
              type="number"
              inputMode="decimal"
              min={0}
              icon={<DollarSign />}
              placeholder="Any"
              value={values.maxPrice}
              onChange={(event) => setValues({ ...values, maxPrice: event.target.value })}
              {...describedBy("filter-max", rangeError)}
            />
          </Field>
        </div>
      </fieldset>

      <div className="-mx-6 -mb-6 flex items-center justify-between gap-3 border-t border-border px-6 py-4">
        <Button
          variant="ghost"
          onClick={() => setValues({ cityId: "", minPrice: "", maxPrice: "" })}
        >
          Clear all
        </Button>
        <Button variant="primary" type="submit" disabled={Boolean(rangeError)}>
          Show stays
        </Button>
      </div>
    </form>
  );
}

export function FiltersModal({ isOpen, onClose, ...props }: FiltersModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filters">
      <FiltersForm {...props} onClose={onClose} />
    </Modal>
  );
}
