import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import ModalDialog from "./ModalDialog";

export default function TicketModal({ open, onClose, booking }) {
  if (!booking) {
    return (
      <ModalDialog open={open} onClose={onClose} title="Digital Boarding Pass" titleId="ticket-modal-title">
        <div />
      </ModalDialog>
    );
  }

  const event = booking.eventId;
  const isCancelled = booking.status === "CANCELLED";
  const formattedDate = event?.date
    ? new Date(event.date).toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Upcoming";

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Digital Boarding Pass"
      titleId="ticket-modal-title"
      maxWidth="max-w-md"
    >
      {/* Apple Wallet-inspired pass card */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFB] shadow-editorial dark:border-white/[0.08] dark:bg-[#09090B] dark:shadow-none">
        <div className="bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] px-5 py-5 text-white dark:from-[#1D4ED8] dark:to-[#0F172A]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-100">
              <Ticket className="h-3.5 w-3.5" />
              SeatLock Pass
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
                isCancelled
                  ? "bg-rose-500/25 text-rose-100"
                  : booking.checkedIn
                  ? "bg-white/20 text-white"
                  : "bg-emerald-500/25 text-emerald-100"
              }`}
            >
              {isCancelled ? <XCircle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
              {isCancelled ? "CANCELLED" : booking.checkedIn ? "CHECKED IN" : "CONFIRMED"}
            </span>
          </div>

          <h2 className="font-display mt-3 text-xl font-bold tracking-tight text-white">
            {event?.title || "Event Pass"}
          </h2>
          <div className="mt-2.5 space-y-1 text-xs text-blue-100/90">
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formattedDate}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {event?.venue || "Venue"}
            </p>
          </div>
        </div>

        {/* Perforated wallet divider */}
        <div className="relative border-t border-dashed border-zinc-300 dark:border-white/[0.15]">
          <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-white dark:bg-[#121215]" />
          <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-white dark:bg-[#121215]" />
        </div>

        <div className="flex flex-col items-center px-5 py-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-sm">
            <QRCodeSVG value={booking.bookingCode} size={164} level="M" />
          </div>
          <p className="mt-3.5 font-mono text-lg font-bold tracking-[0.2em] text-[#09090B] dark:text-[#FAFAFA]">
            {booking.bookingCode}
          </p>
          <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Scan at venue entrance for instant verification
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-zinc-200 bg-white px-5 py-4 text-xs dark:border-white/[0.08] dark:bg-[#121215]">
          <div>
            <p className="text-[#52525B] dark:text-[#A1A1AA]">Assigned Seats</p>
            <p className="mt-0.5 font-mono font-bold text-[#09090B] dark:text-[#FAFAFA]">
              {booking.seatLabels?.join(", ")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[#52525B] dark:text-[#A1A1AA]">Total Paid</p>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#10B981]">
              ${booking.totalAmount}
            </p>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
