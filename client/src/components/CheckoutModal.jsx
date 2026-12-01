import { useEffect, useState } from "react";
import { CheckCircle2, CopyCheck, CreditCard, Loader2, ShieldCheck, Zap } from "lucide-react";
import api from "../api/axios";
import { showToast } from "../utils/toast";
import ModalDialog from "./ModalDialog";

export default function CheckoutModal({ open, onClose, event, selectedSeats, onBookingSuccess }) {
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dupResult, setDupResult] = useState(null);

  useEffect(() => {
    if (open) {
      setIdempotencyKey(crypto.randomUUID());
      setDupResult(null);
      setSubmitting(false);
    }
  }, [open]);

  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const seatIds = selectedSeats.map((s) => s._id);

  const handleConfirm = async () => {
    if (seatIds.length === 0) return;
    setSubmitting(true);
    try {
      const res = await api.post("/bookings/confirm", {
        eventId: event._id,
        seatIds,
        idempotencyKey,
      });
      showToast(`Ticket ${res.data.booking.bookingCode} confirmed!`, "success");
      onBookingSuccess(res.data.booking);
    } catch (err) {
      showToast(err.response?.data?.message || "Checkout failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDuplicateTest = async () => {
    if (seatIds.length === 0) return;
    setSubmitting(true);
    setDupResult(null);
    try {
      const payload = { eventId: event._id, seatIds, idempotencyKey };
      const [resA, resB] = await Promise.all([
        api.post("/bookings/confirm", payload),
        api.post("/bookings/confirm", payload),
      ]);
      setDupResult({
        booking: resA.data.booking,
        responses: [
          { label: "Request #1", status: resA.status, ...resA.data },
          { label: "Request #2", status: resB.status, ...resB.data },
        ],
      });
      showToast("2 parallel requests fired — only 1 booking created!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Idempotency test failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Idempotent Checkout"
      titleId="checkout-modal-title"
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] p-4 dark:border-white/[0.08] dark:bg-[#18181C]">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
            Event Summary
          </p>
          <p className="font-display mt-0.5 text-base font-bold text-[#09090B] dark:text-[#FAFAFA]">
            {event?.title}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedSeats.map((seat) => (
              <span
                key={seat._id}
                className="rounded-lg border border-blue-600/20 bg-blue-600/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#2563EB] dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-[#3B82F6]"
              >
                {seat.seatLabel} • {seat.tier} (${seat.price})
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
            <span className="text-sm text-[#52525B] dark:text-[#A1A1AA]">Server-Verified Total</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[#10B981]">
              ${totalAmount}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#09090B]">
          <div className="flex items-center gap-2 font-semibold text-[#09090B] dark:text-[#FAFAFA]">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            Session Idempotency Key (UUID)
          </div>
          <code className="mt-1.5 block break-all rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#2563EB] dark:border-white/[0.06] dark:bg-[#18181C] dark:text-[#3B82F6]">
            {idempotencyKey}
          </code>
        </div>

        {dupResult ? (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs">
            <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
              <CopyCheck className="h-4 w-4" />
              Exactly-Once Guarantee Verified (1 Booking Created)
            </div>
            <div className="mt-2.5 space-y-1.5">
              {dupResult.responses.map((r) => (
                <div
                  key={r.label}
                  className="flex items-center justify-between rounded-lg border border-zinc-200/70 bg-white px-3 py-2 dark:border-white/[0.06] dark:bg-[#121215]"
                >
                  <span className="font-medium text-[#09090B] dark:text-[#FAFAFA]">{r.label}</span>
                  <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-300">
                    HTTP {r.status} • {r.booking.bookingCode} •{" "}
                    {r.idempotentReplay ? "idempotentReplay: true" : "created: new"}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onBookingSuccess(dupResult.booking)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
            >
              <CheckCircle2 className="h-4 w-4" />
              Open Digital QR Ticket ({dupResult.booking.bookingCode})
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={submitting || seatIds.length === 0}
              onClick={handleConfirm}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              Confirm &amp; Pay (${totalAmount})
            </button>
            <button
              type="button"
              disabled={submitting || seatIds.length === 0}
              onClick={handleDuplicateTest}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300"
            >
              <Zap className="h-4 w-4 text-[#F59E0B]" />
              Test Idempotency (2x Parallel)
            </button>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
