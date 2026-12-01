import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Lock, Terminal } from "lucide-react";
import { Link } from "react-router-dom";

const SAMPLE_SEATS = [
  { id: "A1", status: "BOOKED" },
  { id: "A2", status: "MINE" },
  { id: "A3", status: "AVAILABLE" },
  { id: "A4", status: "AVAILABLE" },
  { id: "B1", status: "AVAILABLE" },
  { id: "B2", status: "OTHER" },
  { id: "B3", status: "AVAILABLE" },
  { id: "B4", status: "BOOKED" },
];

export default function HeroEnginePreview({ events }) {
  const [demoLockedId, setDemoLockedId] = useState("A2");

  const totalSeats = events.reduce((sum, e) => sum + (e.totalSeats || 0), 0);
  const availSeats = events.reduce((sum, e) => sum + (e.availableSeats || 0), 0);
  const firstEventId = events[0]?._id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.08 }}
      className="rounded-2xl border border-[#E4E4E7] bg-white/85 p-4 shadow-editorial backdrop-blur-xl sm:p-5 dark:border-white/[0.08] dark:bg-[#121215]/85 dark:shadow-none"
    >
      <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
          </span>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#09090B] dark:text-[#FAFAFA]">
            Live Seat Telemetry
          </span>
        </div>
        <span className="rounded-full border border-zinc-200 bg-[#FAFAFB] px-2.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#52525B] dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#A1A1AA]">
          {totalSeats > 0 ? `${availSeats}/${totalSeats} open` : "Syncing..."}
        </span>
      </div>

      {/* Interactive miniature seat matrix */}
      <div className="my-4 rounded-xl border border-zinc-200/80 bg-[#FAFAFB] p-3.5 dark:border-white/[0.06] dark:bg-[#09090B]">
        <div className="mb-2.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
          <span>Click a seat to preview lock</span>
          <span className="text-[#2563EB] dark:text-[#3B82F6]">TTL 05:00</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {SAMPLE_SEATS.map((seat) => {
            const isMine = seat.id === demoLockedId;
            const isAvailable = seat.status === "AVAILABLE" || (seat.status === "MINE" && !isMine);
            const state = isMine ? "MINE" : isAvailable ? "AVAILABLE" : seat.status;

            const cls =
              state === "MINE"
                ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm shadow-blue-600/25 dark:border-[#3B82F6] dark:bg-[#3B82F6]"
                : state === "AVAILABLE"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:border-emerald-500 dark:text-emerald-300"
                : state === "OTHER"
                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 cursor-not-allowed"
                : "border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-white/[0.06] dark:bg-[#18181C] dark:text-zinc-600 cursor-not-allowed";

            const clickable = state === "AVAILABLE" || state === "MINE";
            return (
              <button
                key={seat.id}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && setDemoLockedId(seat.id)}
                className={`flex h-9 items-center justify-center gap-1 rounded-lg border font-mono text-[11px] font-semibold transition ${cls}`}
              >
                {state === "MINE" && <Lock className="h-2.5 w-2.5" />}
                {seat.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Atomic query preview bar */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-[#FAFAFB] px-3 py-2 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#18181C]">
        <span className="flex items-center gap-1.5 truncate text-[#52525B] dark:text-[#A1A1AA]">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
          <span className="truncate">findOneAndUpdate({demoLockedId})</span>
        </span>
        <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
          200 LOCKED
        </span>
      </div>

      {firstEventId && (
        <Link
          to={`/events/${firstEventId}`}
          className="mt-3 flex items-center justify-between rounded-xl px-1 pt-1 text-xs font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] dark:text-[#3B82F6] dark:hover:text-blue-400"
        >
          <span>Launch live 20-request concurrency test</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </motion.div>
  );
}
