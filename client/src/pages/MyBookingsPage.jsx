import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, QrCode, Ticket, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import TicketModal from "../components/TicketModal";
import { showToast } from "../utils/toast";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/bookings/my");
      setBookings(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load bookings.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      const res = await api.post(`/bookings/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? res.data.booking : b)));
      showToast("Booking cancelled and seats returned to available pool.", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to cancel booking.", "error");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          My Digital Passes
        </h1>
        <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
          Present your scannable QR pass at the venue gate or release seats if plans change.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#121215]"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E4E4E7] bg-white p-14 text-center shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
          <Ticket className="mx-auto h-10 w-10 text-[#52525B]/50 dark:text-[#A1A1AA]/50" />
          <p className="font-display mt-3 text-base font-semibold text-[#09090B] dark:text-[#FAFAFA]">
            No bookings yet
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Explore upcoming events and lock your seats atomically.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, idx) => {
            const ev = booking.eventId;
            const isCancelled = booking.status === "CANCELLED";
            return (
              <motion.article
                key={booking._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.25) }}
                className="relative flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-editorial sm:flex-row dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none"
              >
                {/* Main left ticket body */}
                <div className="flex-1 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold tracking-wider text-[#2563EB] dark:text-[#3B82F6]">
                      {booking.bookingCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isCancelled
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                          : booking.checkedIn
                          ? "bg-blue-500/15 text-[#2563EB] dark:text-[#3B82F6]"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {isCancelled ? "CANCELLED" : booking.checkedIn ? "CHECKED IN" : "CONFIRMED"}
                    </span>
                  </div>

                  <h2 className="font-display mt-2 text-lg font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                    {ev?.title || "Event Pass"}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                      {ev?.date ? new Date(ev.date).toLocaleDateString() : "Upcoming"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                      {ev?.venue || "Venue"}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {booking.seatLabels?.map((label) => (
                      <span
                        key={label}
                        className="rounded-lg border border-zinc-200 bg-[#FAFAFB] px-2.5 py-1 font-mono text-xs font-semibold text-[#09090B] dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA]"
                      >
                        {label}
                      </span>
                    ))}
                    <span className="ml-auto font-mono text-base font-bold tabular-nums text-[#10B981]">
                      ${booking.totalAmount}
                    </span>
                  </div>
                </div>

                {/* Vertical perforated tear-line with semicircular cutouts */}
                <div className="relative flex items-center justify-center border-t border-dashed border-zinc-300 sm:w-px sm:border-l sm:border-t-0 dark:border-white/[0.12]">
                  <span className="hidden sm:block absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border border-[#E4E4E7] bg-[#FAFAFB] dark:border-white/[0.08] dark:bg-[#09090B]" />
                  <span className="hidden sm:block absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full border border-[#E4E4E7] bg-[#FAFAFB] dark:border-white/[0.08] dark:bg-[#09090B]" />
                </div>

                {/* Right ticket stub actions */}
                <div className="flex flex-row items-center justify-between gap-2.5 bg-zinc-50/70 p-4 sm:w-48 sm:flex-col sm:justify-center sm:p-5 dark:bg-[#18181C]/60">
                  <button
                    type="button"
                    onClick={() => setActiveTicket(booking)}
                    className="flex flex-1 sm:w-full sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
                  >
                    <QrCode className="h-4 w-4" />
                    View QR Pass
                  </button>
                  {!isCancelled && (
                    <button
                      type="button"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancel(booking._id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-transparent px-3 py-2 text-xs font-medium text-[#52525B] transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50 dark:text-[#A1A1AA] dark:hover:text-rose-300 sm:w-full"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === booking._id ? "Cancelling..." : "Cancel Pass"}
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <TicketModal
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        booking={activeTicket}
      />
    </main>
  );
}
