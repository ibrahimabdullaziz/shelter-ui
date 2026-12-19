import { createElement } from "react";
import {
  BedDouble,
  Building2,
  Castle,
  Hotel,
  House,
  Tent,
  TreePine,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";

/** Categories come from the API, so match on keywords and fall back to a house. */
const iconByKeyword: Array<[RegExp, LucideIcon]> = [
  [/apart|flat|condo/i, Building2],
  [/villa|palace|mansion/i, Castle],
  [/cabin|chalet|lodge/i, TreePine],
  [/studio|room|loft/i, BedDouble],
  [/beach|sea|coast/i, Waves],
  [/country|farm|rural|garden/i, Trees],
  [/hotel|hostel|guest ?house/i, Hotel],
  [/camp|tent|glamp/i, Tent],
];

function categoryIcon(name: string | undefined): LucideIcon {
  if (!name) return House;
  return iconByKeyword.find(([pattern]) => pattern.test(name))?.[1] ?? House;
}

/** The matching icon for a category name. */
export function CategoryIcon({ name, className }: { name: string | undefined; className?: string }) {
  return createElement(categoryIcon(name), { className, "aria-hidden": true });
}
