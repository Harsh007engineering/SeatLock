import { motion } from "framer-motion";
import { ArrowDownUp, Search, X } from "lucide-react";

const CATEGORIES = ["All", "Concert", "Tech", "Workshop", "Comedy"];

export default function HomeToolbar({ category, onCategoryChange, search, onSearchChange, sortBy, onSortChange }) {
  return (
    <div className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-[#E4E4E7] bg-white/85 p-2 shadow-editorial backdrop-blur-xl md:flex-row md:items-center md:justify-between dark:border-white/[0.08] dark:bg-[#121215]/85 dark:shadow-none">
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-zinc-100/80 p-1 dark:bg-[#18181C]">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="activeCategory"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#2563EB] shadow-sm dark:bg-[#3B82F6]"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-1 items-center gap-2 md:max-w-lg">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]" />
          <input
            type="search"
            enterKeyHint="search"
            aria-label="Search events"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search events, venues..."
            className="w-full rounded-xl border border-transparent bg-zinc-100/80 py-2 pl-9 pr-8 text-sm text-[#09090B] placeholder-[#52525B]/70 transition focus:border-[#2563EB] focus:bg-white focus:outline-none dark:bg-[#18181C] dark:text-[#FAFAFA] dark:placeholder-[#A1A1AA]/60 dark:focus:border-[#3B82F6] dark:focus:bg-[#09090B]"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="relative shrink-0">
          <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]" />
          <select
            aria-label="Sort events"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-[#E4E4E7] bg-white py-2 pl-8 pr-3 text-xs font-semibold text-[#09090B] focus:border-[#2563EB] focus:outline-none dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA]"
          >
            <option value="date">Soonest Date</option>
            <option value="price">Lowest Price</option>
            <option value="seats">Most Available</option>
          </select>
        </div>
      </div>
    </div>
  );
}
