import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, ScanLine } from "lucide-react";
import api from "../api/axios";

export default function AdminCheckIn() {
  const [bookingCode, setBookingCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!bookingCode.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await api.post("/admin/checkin", { bookingCode });
      setStatus({ ok: true, message: res.data.message, booking: res.data.booking });
    } catch (err) {
      setStatus({
        ok: false,
        message: err.response?.data?.message || "Verification failed.",
        booking: err.response?.data?.booking || null,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-fit space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-editorial dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
      <div className="flex items-center gap-2">
        <ScanLine className="h-5 w-5 text-[#10B981]" />
        <h2 className="font-display text-base font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          Gate Ticket Check-In Verifier
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
        Enter a booking code (e.g.{" "}
        <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono font-semibold text-[#09090B] dark:bg-[#18181C] dark:text-[#FAFAFA]">
          SL-SEED1A
        </span>
        ) to admit an attendee atomically and block duplicate gate scans.
      </p>

      <form onSubmit={handleVerify} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          required
          aria-label="Booking code"
          value={bookingCode}
          onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
          placeholder="SL-XXXXXX"
          className="flex-1 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 font-mono text-sm uppercase text-[#09090B] transition focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA]"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-600 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
          Verify &amp; Check In
        </button>
      </form>

      {status && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            status.ok
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {status.ok ? (
              <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            )}
            <span>{status.message}</span>
          </div>
          {status.booking && (
            <div className="mt-2.5 grid gap-1.5 border-t border-current/15 pt-2.5 font-mono text-xs opacity-90 sm:grid-cols-2">
              <p>Attendee: {status.booking.userId?.name || "N/A"}</p>
              <p>Event: {status.booking.eventId?.title || "N/A"}</p>
              <p>Seats: {status.booking.seatLabels?.join(", ")}</p>
              <p className="tabular-nums">Amount: ${status.booking.totalAmount}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
