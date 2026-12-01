import { Clock, Lock, ShoppingBag } from "lucide-react";

export function SelectionSidebar({ selectedSeats, remainingSec, onCheckout }) {
  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const pct = Math.min(100, Math.round((remainingSec / 300) * 100));
  const mins = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const secs = String(remainingSec % 60).padStart(2, "0");

  return (
    <aside className="lg:sticky lg:top-24 h-fit rounded-2xl border border-[#E4E4E7] bg-white/85 p-6 shadow-editorial backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#121215]/85 dark:shadow-none">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          Checkout Summary
        </h2>
        {selectedSeats.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
            <Clock className="h-3 w-3" />
            {mins}:{secs}
          </span>
        )}
      </div>

      {selectedSeats.length > 0 && remainingSec > 0 && (
        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-[#18181C]">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all duration-1000"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
            Seats are atomically held for you until the timer expires.
          </p>
        </div>
      )}

      {selectedSeats.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 p-4 text-center dark:border-white/[0.08] dark:bg-[#18181C]/60">
          <Lock className="mx-auto h-5 w-5 text-[#2563EB] dark:text-[#3B82F6]" />
          <p className="mt-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Click any emerald seat on the map to acquire an exclusive 5-minute atomic hold.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            {selectedSeats.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] px-3.5 py-2.5 text-sm dark:border-white/[0.08] dark:bg-[#18181C]"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-blue-600/10 px-2 py-0.5 font-mono text-xs font-bold text-[#2563EB] dark:bg-blue-500/15 dark:text-[#3B82F6]">
                    {s.seatLabel}
                  </span>
                  <span className="text-xs text-[#52525B] dark:text-[#A1A1AA]">{s.tier}</span>
                </div>
                <span className="font-mono font-semibold tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                  ${s.price}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-zinc-200/80 pt-3.5 dark:border-white/[0.08]">
            <span className="text-sm text-[#52525B] dark:text-[#A1A1AA]">Total Due</span>
            <span className="font-mono text-2xl font-bold tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
              ${totalAmount}
            </span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
          >
            <ShoppingBag className="h-4 w-4" />
            Proceed to Checkout
          </button>
        </div>
      )}
    </aside>
  );
}
