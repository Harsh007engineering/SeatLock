import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";

export default function EventCard({ event, index = 0 }) {
  const formattedDate = new Date(event.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const availabilityPct =
    event.totalSeats > 0 ? Math.round((event.availableSeats / event.totalSeats) * 100) : 0;
  const fillingFast = availabilityPct < 85;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.05, 0.25) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-editorial transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-editorial-hover dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none dark:hover:border-blue-500/40"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-[#18181C]">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/15 to-zinc-200 dark:from-blue-500/20 dark:to-[#18181C]">
            <Ticket className="h-10 w-10 text-[#2563EB]/60 dark:text-[#3B82F6]/60" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/20" />

        {/* Frosted glass category pill top-left */}
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
          {event.category}
        </span>

        {/* Frosted status indicator top-right */}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full ${fillingFast ? "bg-[#F59E0B]" : "bg-[#10B981]"}`} />
          {fillingFast ? "Filling Fast" : "Open"}
        </span>

        {/* Frosted glass price tag bottom-right */}
        <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-white backdrop-blur-md">
          From ${event.minPrice}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-display line-clamp-1 text-lg font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          {event.title}
        </h2>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          {event.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
            <span>{formattedDate}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
            <span className="truncate">{event.venue}</span>
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="border-t border-zinc-200/80 pt-4 dark:border-white/[0.08]">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#52525B] dark:text-[#A1A1AA]">Availability</span>
              <span className="font-mono font-semibold tabular-nums text-[#10B981]">
                {event.availableSeats}/{event.totalSeats} seats
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-[#18181C]">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                style={{ width: `${availabilityPct}%` }}
              />
            </div>

            <Link
              to={`/events/${event._id}`}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
            >
              Select Seats
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
