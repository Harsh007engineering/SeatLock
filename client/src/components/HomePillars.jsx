import { Flame, Lock, QrCode } from "lucide-react";

const PILLARS = [
  {
    num: "01",
    title: "Atomic Seat Locks",
    desc: "Single-document MongoDB findOneAndUpdate locks prevent double-booking without Redis.",
    icon: Lock,
  },
  {
    num: "02",
    title: "Idempotent Checkout",
    desc: "Session UUID keys replay duplicate payment retries safely with zero extra charges.",
    icon: QrCode,
  },
  {
    num: "03",
    title: "Live 20x Stress Test",
    desc: "Fire 20 parallel contenders on any seat to inspect 1 winner vs 19 HTTP 409 conflicts.",
    icon: Flame,
  },
];

export default function HomePillars() {
  return (
    <div className="mt-12 grid gap-4 border-t border-zinc-200/80 pt-8 sm:grid-cols-3 dark:border-white/[0.08]">
      {PILLARS.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.num}
            className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                {item.num}
              </span>
              <Icon className="h-4 w-4 text-[#52525B] dark:text-[#A1A1AA]" />
            </div>
            <h3 className="font-display mt-2.5 text-sm font-bold text-[#09090B] dark:text-[#FAFAFA]">
              {item.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {item.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}
