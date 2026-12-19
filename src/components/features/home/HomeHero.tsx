import { Globe, House } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ease } from "../../../lib/motion";
import type { City } from "../../../types/api";
import { SearchBar, type SearchValues } from "./SearchBar";
import type { StaySearch } from "./useStaySearch";

interface HomeHeroProps {
  cities: City[];
  totalStays: number | undefined;
  search: StaySearch;
  onSearch: (values: SearchValues) => void;
}

const headline = ["Find a place that", "feels like home."];

export function HomeHero({ cities, totalStays, search, onSearch }: HomeHeroProps) {
  const ref = useRef<HTMLElement>(null);
  // The photo drifts slower than the page while the hero scrolls away.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={ref}
      aria-labelledby="home-hero-title"
      className="relative isolate overflow-hidden rounded-hero bg-ink"
    >
      <motion.div className="absolute inset-0 -z-10" style={{ y: photoY }} aria-hidden="true">
        <motion.img
          src="/images/hero.webp"
          alt=""
          className="size-full object-cover"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: ease.out }}
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(43_30_23/0.72)_0%,rgb(43_30_23/0.42)_45%,rgb(43_30_23/0.08)_75%),linear-gradient(0deg,rgb(43_30_23/0.45),transparent_45%)]"
      />

      {totalStays !== undefined && totalStays > 0 && (
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.6, ease: ease.out }}
          className="absolute top-8 right-8 hidden items-center gap-3 rounded-card bg-surface/95 py-2.5 pr-4 pl-2.5 shadow-float backdrop-blur md:flex"
        >
          <motion.span
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="grid size-9 place-items-center rounded-full bg-primary-soft text-primary"
            aria-hidden="true"
          >
            <House className="size-4" />
          </motion.span>
          <span className="grid leading-tight">
            <span className="text-sm font-semibold text-ink">{totalStays} stays ready</span>
            <span className="text-[11px] text-text">to book right now</span>
          </span>
        </motion.div>
      )}

      <div className="grid gap-8 px-6 pt-14 pb-6 sm:px-10 sm:pt-20 lg:px-14 lg:pt-24 lg:pb-10">
        <div className="grid max-w-xl gap-5">
          {cities.length > 0 && (
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5, ease: ease.out }}
              className="inline-flex w-fit items-center gap-2 rounded-pill bg-white/15 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-md"
            >
              <Globe className="size-3.5" aria-hidden="true" />
              Stays across {cities.length} {cities.length === 1 ? "city" : "cities"}
            </motion.span>
          )}

          <h1
            id="home-hero-title"
            className="text-[34px] leading-[1.05] font-semibold text-white sm:text-[52px] lg:text-[60px]"
          >
            {headline.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + index * 0.12, duration: 0.8, ease: ease.out }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6, ease: ease.out }}
            className="max-w-sm text-[15px] leading-relaxed text-white/85"
          >
            Handpicked apartments, villas and cabins — booked in a few warm clicks.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7, ease: ease.out }}
          className="max-w-5xl"
        >
          <SearchBar
            // Remount when the URL changes (back/forward) so the fields match it.
            key={`${search.cityId}|${search.checkIn}|${search.checkOut}|${search.guests ?? ""}`}
            cities={cities}
            initial={search}
            onSearch={onSearch}
          />
        </motion.div>
      </div>
    </section>
  );
}
