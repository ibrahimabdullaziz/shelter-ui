import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { spring } from "../../../lib/motion";
import type { City } from "../../../types/api";
import { getTomorrow } from "../bookings/bookingDateUtils";
import { useLocalToday } from "../bookings/useLocalToday";
import type { StaySearch } from "./useStaySearch";

export interface SearchValues {
  cityId: string;
  checkIn: string;
  checkOut: string;
  guests: number | undefined;
}

interface SearchBarProps {
  cities: City[];
  initial: Pick<StaySearch, "cityId" | "checkIn" | "checkOut" | "guests">;
  onSearch: (values: SearchValues) => void;
}

type Segment = "where" | "checkIn" | "checkOut" | "guests";

const MAX_GUESTS = 16;

/** Native controls laid invisibly over a styled label and value. */
const overlayControl =
  "absolute inset-0 size-full cursor-pointer appearance-none opacity-0 [color-scheme:light]";

function SearchSegment({
  id,
  label,
  icon,
  value,
  placeholder,
  active,
  className,
  children,
}: {
  id: Segment;
  label: string;
  icon: ReactNode;
  value: string;
  placeholder: string;
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 items-center gap-3 rounded-pill px-4 py-2.5 transition-colors duration-200 hover:bg-canvas/70",
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId="search-segment-active"
          transition={spring.snappy}
          className="absolute inset-0 rounded-pill bg-canvas shadow-[inset_0_0_0_1px_var(--color-border)]"
          aria-hidden="true"
        />
      )}
      <span className="relative text-primary [&>svg]:size-4" aria-hidden="true">
        {icon}
      </span>
      <span className="relative grid min-w-0 text-left leading-tight">
        <span className="text-[11px] font-semibold text-ink" id={`search-${id}-label`}>
          {label}
        </span>
        <span className={cn("truncate text-[13px]", value ? "text-ink" : "text-muted")}>
          {value || placeholder}
        </span>
      </span>
      {children}
    </div>
  );
}

function formatShortDate(value: string) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** The white pill in the hero: Where · Check in · Check out · Guests · Search. */
export function SearchBar({ cities, initial, onSearch }: SearchBarProps) {
  const { today } = useLocalToday();
  const [values, setValues] = useState<SearchValues>(initial);
  const [active, setActive] = useState<Segment | null>(null);

  const cityName = cities.find((city) => city.id === values.cityId)?.name ?? "";

  const set = (patch: Partial<SearchValues>) => setValues((current) => ({ ...current, ...patch }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(values);
  };

  const openPicker = (event: MouseEvent<HTMLInputElement>) => {
    try {
      event.currentTarget.showPicker();
    } catch {
      // Older browsers: the native control still works when focused.
    }
  };

  const focusProps = (segment: Segment) => ({
    onFocus: () => setActive(segment),
    onBlur: () => setActive((current) => (current === segment ? null : current)),
  });

  return (
    <form
      role="search"
      aria-label="Search stays"
      onSubmit={handleSubmit}
      className="grid w-full grid-cols-2 gap-1 rounded-[28px] bg-surface p-2 shadow-float sm:rounded-pill lg:flex lg:items-center"
    >
      <SearchSegment
        id="where"
        label="Where"
        icon={<MapPin />}
        value={cityName}
        placeholder="Search a city"
        active={active === "where"}
        className="col-span-2 lg:flex-[1.3]"
      >
        <select
          aria-labelledby="search-where-label"
          value={values.cityId}
          onChange={(event) => set({ cityId: event.target.value })}
          className={overlayControl}
          {...focusProps("where")}
        >
          <option value="">Anywhere</option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </SearchSegment>

      <span className="hidden h-8 w-px bg-border lg:block" aria-hidden="true" />

      <SearchSegment
        id="checkIn"
        label="Check in"
        icon={<CalendarDays />}
        value={formatShortDate(values.checkIn)}
        placeholder="Add date"
        active={active === "checkIn"}
        className="lg:flex-1"
      >
        <input
          type="date"
          aria-labelledby="search-checkIn-label"
          min={today}
          value={values.checkIn}
          onChange={(event) => {
            const checkIn = event.target.value;
            // Drop a check-out that would now be on or before check-in.
            set({ checkIn, checkOut: values.checkOut && values.checkOut <= checkIn ? "" : values.checkOut });
          }}
          onClick={openPicker}
          className={overlayControl}
          {...focusProps("checkIn")}
        />
      </SearchSegment>

      <span className="hidden h-8 w-px bg-border lg:block" aria-hidden="true" />

      <SearchSegment
        id="checkOut"
        label="Check out"
        icon={<CalendarDays />}
        value={formatShortDate(values.checkOut)}
        placeholder="Add date"
        active={active === "checkOut"}
        className="lg:flex-1"
      >
        <input
          type="date"
          aria-labelledby="search-checkOut-label"
          min={values.checkIn ? getTomorrow(values.checkIn) : getTomorrow(today)}
          value={values.checkOut}
          onChange={(event) => set({ checkOut: event.target.value })}
          onClick={openPicker}
          className={overlayControl}
          {...focusProps("checkOut")}
        />
      </SearchSegment>

      <span className="hidden h-8 w-px bg-border lg:block" aria-hidden="true" />

      <SearchSegment
        id="guests"
        label="Guests"
        icon={<Users />}
        value={values.guests ? `${values.guests} ${values.guests === 1 ? "guest" : "guests"}` : ""}
        placeholder="Add guests"
        active={active === "guests"}
        className="lg:flex-1"
      >
        <select
          aria-labelledby="search-guests-label"
          value={values.guests ?? ""}
          onChange={(event) => set({ guests: event.target.value ? Number(event.target.value) : undefined })}
          className={overlayControl}
          {...focusProps("guests")}
        >
          <option value="">Any number</option>
          {Array.from({ length: MAX_GUESTS }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count} {count === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </SearchSegment>

      <button
        type="submit"
        className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-primary px-6 text-sm font-semibold text-white shadow-primary transition-[background-color,box-shadow,transform] duration-200 ease-out-soft hover:bg-primary-strong hover:shadow-primary-lg active:scale-[0.97] lg:ml-1"
      >
        <Search className="size-4" aria-hidden="true" />
        Search
      </button>
    </form>
  );
}
