import { motion } from "framer-motion";
import { Crown } from "lucide-react";

const STATE_STYLES = {
  AVAILABLE: {
    body: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:border-emerald-500 hover:bg-emerald-500/20 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:border-emerald-400 cursor-pointer",
    backrest: "bg-emerald-500/50 dark:bg-emerald-400/50",
  },
  MINE: {
    body: "border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-blue-600/25 ring-4 ring-blue-500/20 dark:border-[#3B82F6] dark:bg-[#3B82F6] dark:ring-blue-400/25 cursor-pointer",
    backrest: "bg-white/75",
  },
  OTHER: {
    body: "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:border-amber-500/35 dark:text-amber-300 cursor-not-allowed opacity-85",
    backrest: "bg-amber-500/55",
  },
  BOOKED: {
    body: "border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-white/[0.06] dark:bg-[#18181C] dark:text-zinc-600 cursor-not-allowed",
    backrest: "bg-zinc-300 dark:bg-zinc-700/70",
  },
};

export default function SeatGrid({ seats, currentUserId, pendingSeatId, onSeatClick }) {
  const now = new Date();
  const rowsMap = new Map();
  for (const seat of seats) {
    if (!rowsMap.has(seat.row)) rowsMap.set(seat.row, []);
    rowsMap.get(seat.row).push(seat);
  }
  const rows = Array.from(rowsMap.entries()).sort((a, b) => a[0] - b[0]);

  const getVisualState = (seat) => {
    if (seat.status === "BOOKED") return "BOOKED";
    if (seat.status === "LOCKED" && seat.lockExpiresAt && new Date(seat.lockExpiresAt) > now) {
      return currentUserId && seat.lockedBy === currentUserId ? "MINE" : "OTHER";
    }
    return "AVAILABLE";
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-editorial sm:p-7 dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
      {/* Curved glowing architectural stage arc */}
      <div className="mb-7 flex flex-col items-center">
        <svg viewBox="0 0 400 34" className="w-full max-w-md overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="stageArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 16 28 Q 200 2 384 28"
            fill="none"
            stroke="url(#stageArc)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="-mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#52525B] dark:text-[#A1A1AA]">
          Stage • Front Sightline
        </span>
      </div>

      {/* Legend */}
      <div className="mb-7 flex flex-wrap items-center justify-center gap-4 text-xs text-[#52525B] dark:text-[#A1A1AA]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-emerald-500/45 bg-emerald-500/15" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-[#2563EB] bg-[#2563EB] dark:bg-[#3B82F6]" />
          Selected by You
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-amber-500/45 bg-amber-500/15" />
          Held by Others
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-zinc-200 bg-zinc-100 dark:border-white/[0.08] dark:bg-[#18181C]" />
          Booked
        </span>
      </div>

      {/* Theater grid with left & right row markers and VIP/Regular tier divider */}
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex w-max flex-col gap-2.5">
          {rows.map(([rowNum, rowSeats], idx) => {
            const rowLetter = String.fromCharCode(64 + rowNum);
            const tier = rowSeats[0]?.tier;
            const prevTier = idx > 0 ? rows[idx - 1][1][0]?.tier : tier;
            const showTierDivider = idx > 0 && tier !== prevTier;

            return (
              <div key={rowNum} className="space-y-2.5">
                {idx === 0 && (
                  <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <Crown className="h-3.5 w-3.5" />
                    VIP Front Rows (${rowSeats[0]?.price})
                  </div>
                )}
                {showTierDivider && (
                  <div className="flex items-center gap-3 py-1.5">
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-white/[0.08]" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
                      Regular Section (${rowSeats[0]?.price})
                    </span>
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-white/[0.08]" />
                  </div>
                )}

                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <span className="w-5 text-right font-mono text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                    {rowLetter}
                  </span>

                  <div className="flex gap-2">
                    {rowSeats.map((seat) => {
                      const visual = getVisualState(seat);
                      const style = STATE_STYLES[visual];
                      const disabled = visual === "BOOKED" || visual === "OTHER" || pendingSeatId === seat._id;

                      return (
                        <motion.button
                          key={seat._id}
                          type="button"
                          disabled={disabled}
                          whileHover={disabled ? undefined : { scale: 1.08 }}
                          whileTap={disabled ? undefined : { scale: 0.94 }}
                          transition={{ type: "spring", stiffness: 500, damping: 28 }}
                          onClick={() => onSeatClick(seat, visual)}
                          title={`${seat.seatLabel} • ${seat.tier} ($${seat.price})`}
                          className={`group relative flex h-11 w-10 flex-col items-center justify-center rounded-xl border font-mono text-[11px] font-semibold tabular-nums transition-colors sm:w-11 ${
                            style.body
                          } ${pendingSeatId === seat._id ? "animate-pulse" : ""}`}
                        >
                          {/* Rounded backrest silhouette */}
                          <span className={`mb-1 h-1 w-5 rounded-full ${style.backrest}`} />
                          <span>{seat.seatLabel}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <span className="w-5 text-left font-mono text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                    {rowLetter}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
