import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Flame, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import EventCard from "../components/EventCard";
import HeroEnginePreview from "../components/HeroEnginePreview";
import HomePillars from "../components/HomePillars";
import HomeToolbar from "../components/HomeToolbar";
import { showToast } from "../utils/toast";

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get("/events", { params: { search, category } });
        setEvents(res.data);
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to load events.", "error");
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [search, category]);

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sortBy === "price") return copy.sort((a, b) => (a.minPrice || 0) - (b.minPrice || 0));
    if (sortBy === "seats") return copy.sort((a, b) => (b.availableSeats || 0) - (a.availableSeats || 0));
    return copy.sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events, sortBy]);

  return (
    <main className="relative overflow-hidden">
      {/* Open editorial hero with architectural dot-grid & right-side live telemetry card */}
      <section className="relative border-b border-zinc-200/70 dark:border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_85%_85%_at_50%_30%,black_50%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_30%_0%,rgba(37,99,235,0.11),transparent)] dark:bg-[radial-gradient(ellipse_65%_55%_at_30%_0%,rgba(59,130,246,0.16),transparent)]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-6 sm:px-6 sm:pb-7 sm:pt-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-600/20 bg-blue-600/10 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-[#3B82F6]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Concurrency-Safe Ticketing Engine
              </span>

              <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.03em] leading-[1.08] text-[#09090B] sm:text-5xl dark:text-[#FAFAFA]">
                Reserve live seats with{" "}
                <span className="bg-gradient-to-r from-[#2563EB] to-[#0284C7] bg-clip-text text-transparent dark:from-[#60A5FA] dark:to-[#3B82F6]">
                  atomic
                </span>{" "}
                precision.
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A1A1AA]">
                Explore concerts, engineering summits, and live shows. Hold seats exclusively for 5
                minutes, benchmark 20-way race conditions live, and claim your QR pass.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#events-catalog"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
                >
                  Browse Live Events
                  <ArrowRight className="h-4 w-4" />
                </a>
                {sortedEvents[0] && (
                  <Link
                    to={`/events/${sortedEvents[0]._id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#09090B] shadow-editorial transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#121215] dark:text-[#FAFAFA] dark:shadow-none dark:hover:border-white/20"
                  >
                    <Flame className="h-4 w-4 text-[#F59E0B]" />
                    Run Race Demo
                  </Link>
                )}
              </div>
            </motion.div>

            <div className="hidden lg:col-span-5 lg:block">
              <HeroEnginePreview events={events} />
            </div>
          </div>

          <HomeToolbar
            category={category}
            onCategoryChange={setCategory}
            search={search}
            onSearchChange={setSearch}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>
      </section>

      <section id="events-catalog" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
            Upcoming Events
          </h2>
          <span className="font-mono text-xs font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
            Showing {sortedEvents.length} {sortedEvents.length === 1 ? "event" : "events"}
          </span>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#121215]" />
            ))}
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E4E4E7] bg-white p-12 text-center shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
            <p className="font-display text-base font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              No matching events found
            </p>
            <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((event, idx) => (
              <EventCard key={event._id} event={event} index={idx} />
            ))}
          </div>
        )}

        <HomePillars />
      </section>
    </main>
  );
}
