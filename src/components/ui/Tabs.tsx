import { motion } from "motion/react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

const listClasses =
  "inline-flex max-w-full gap-1 overflow-x-auto rounded-pill border border-border bg-surface p-1 shadow-card";
const tabClasses =
  "relative isolate inline-flex h-9 shrink-0 items-center gap-2 rounded-pill px-4 text-[13px] font-medium whitespace-nowrap transition-colors duration-200";

function Indicator({ groupId }: { groupId: string }) {
  return (
    <motion.span
      layoutId={`${groupId}-indicator`}
      className="absolute inset-0 z-0 rounded-pill bg-ink"
      transition={spring.snappy}
      aria-hidden="true"
    />
  );
}

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  count?: number;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Unique per page: the sliding pill animates within one group. */
  groupId: string;
  label: string;
  className?: string;
}

/** Pill tabs whose dark indicator slides to the selected tab. */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  groupId,
  label,
  className,
}: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className={cn(listClasses, className)}>
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.value)}
            className={cn(tabClasses, selected ? "text-white" : "text-text hover:text-ink")}
          >
            {selected && <Indicator groupId={groupId} />}
            <span className="relative z-10">{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "relative z-10 rounded-pill px-1.5 text-[11px] leading-5",
                  selected ? "bg-white/20" : "bg-sand-muted",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface NavTabsProps {
  items: Array<{ to: string; label: ReactNode; end?: boolean }>;
  groupId: string;
  label: string;
  className?: string;
}

/** The same pill tabs, but each tab is a route link (host dashboard). */
export function NavTabs({ items, groupId, label, className }: NavTabsProps) {
  return (
    <nav aria-label={label} className={cn(listClasses, className)}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(tabClasses, isActive ? "text-white" : "text-text hover:text-ink")
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <Indicator groupId={groupId} />}
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
