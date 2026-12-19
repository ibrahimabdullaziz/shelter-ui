import { LayoutGrid, SlidersHorizontal } from "lucide-react";
import { cn } from "../../../lib/cn";
import type { Category } from "../../../types/api";
import { Chip } from "../../ui/Chip";
import { CategoryIcon } from "./categoryIcon";

interface CategoryChipsProps {
  categories: Category[];
  value: string;
  onChange: (categoryId: string) => void;
  filterCount: number;
  onOpenFilters: () => void;
}

export function CategoryChips({
  categories,
  value,
  onChange,
  filterCount,
  onOpenFilters,
}: CategoryChipsProps) {
  return (
    <div className="flex items-center gap-4">
      <div
        role="group"
        aria-label="Stay type"
        // Scrolls sideways on small screens; the fade hints there's more.
        className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1 [mask-image:linear-gradient(90deg,#000_92%,transparent)] [scrollbar-width:none]"
      >
        <Chip
          active={!value}
          layoutGroupId="category"
          icon={<LayoutGrid className="size-3.5" aria-hidden="true" />}
          onClick={() => onChange("")}
        >
          All stays
        </Chip>
        {categories.map((category) => (
          <Chip
            key={category.id}
            active={value === category.id}
            layoutGroupId="category"
            icon={<CategoryIcon name={category.name} className="size-3.5" />}
            onClick={() => onChange(category.id)}
          >
            {category.name}
          </Chip>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={filterCount ? `Filters, ${filterCount} active` : "Filters"}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-2 rounded-input border bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors duration-200 hover:border-ink",
          filterCount ? "border-ink" : "border-border-strong",
        )}
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        Filters
        {filterCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-white">
            {filterCount}
          </span>
        )}
      </button>
    </div>
  );
}
