import { motion } from "framer-motion";
import { BarChart3, DollarSign, Percent, TicketCheck } from "lucide-react";

export default function AdminAnalytics({ analytics }) {
  if (!analytics) return null;
  const { summary, perEvent } = analytics;

  const kpis = [
    {
      label: "Total Confirmed Revenue",
      value: `$${summary.totalRevenue}`,
      sub: "Settled across active events",
      icon: DollarSign,
      accent: "border-t-[#10B981]",
      iconColor: "text-[#10B981]",
    },
    {
      label: "Confirmed Bookings",
      value: summary.totalConfirmedBookings,
      sub: "Idempotent verified passes",
      icon: TicketCheck,
      accent: "border-t-[#2563EB] dark:border-t-[#3B82F6]",
      iconColor: "text-[#2563EB] dark:text-[#3B82F6]",
    },
    {
      label: "Overall Occupancy",
      value: `${summary.overallOccupancyPct}%`,
      sub: `${summary.bookedSeatsAll} / ${summary.totalSeatsAll} seats booked`,
      icon: Percent,
      accent: "border-t-[#F59E0B]",
      iconColor: "text-[#F59E0B]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
              className={`rounded-2xl border border-t-2 border-[#E4E4E7] ${kpi.accent} bg-white p-5 shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>{kpi.label}</span>
                <Icon className={`h-4 w-4 ${kpi.iconColor}`} />
              </div>
              <p className="font-mono mt-2.5 text-3xl font-bold tracking-tight tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                {kpi.value}
              </p>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                {kpi.sub}
              </p>
            </motion.div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
        <div className="flex items-center gap-2 border-b border-zinc-200/80 px-5 py-4 dark:border-white/[0.08]">
          <BarChart3 className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" />
          <h2 className="font-display text-sm font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
            Event Revenue &amp; Occupancy Breakdown
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:bg-[#18181C] dark:text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Bookings</th>
                <th className="px-5 py-3">Occupancy</th>
                <th className="px-5 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.06]">
              {perEvent.map((row) => (
                <tr key={row.eventId} className="transition-colors hover:bg-zinc-50 dark:hover:bg-[#18181C]/70">
                  <td className="px-5 py-3.5 font-medium text-[#09090B] dark:text-[#FAFAFA]">
                    {row.title}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full border border-zinc-200 bg-[#FAFAFB] px-2.5 py-0.5 text-xs font-medium text-[#52525B] dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#A1A1AA]">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                    {row.confirmedBookings}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-[#18181C]">
                        <div
                          className="h-full rounded-full bg-[#2563EB] dark:bg-[#3B82F6]"
                          style={{ width: `${row.occupancyPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {row.occupancyPct}% ({row.bookedSeats}/{row.totalSeats})
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#10B981]">
                    ${row.revenue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
