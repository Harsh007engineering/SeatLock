import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Flame, MapPin } from "lucide-react";
import api from "../api/axios";
import CheckoutModal from "../components/CheckoutModal";
import RaceSimulatorModal from "../components/RaceSimulatorModal";
import SeatGrid from "../components/SeatGrid";
import { SelectionSidebar } from "../components/SelectionSidebar";
import TicketModal from "../components/TicketModal";
import { useAuth } from "../context/AuthContext";
import { showToast } from "../utils/toast";

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingSeatId, setPendingSeatId] = useState(null);
  const [nowMs, setNowMs] = useState(Date.now());
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [raceOpen, setRaceOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const fetchEvent = useCallback(async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.event);
      setSeats(res.data.seats);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load event.", "error");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const myLockedSeats = seats.filter(
    (s) =>
      user &&
      s.status === "LOCKED" &&
      s.lockedBy === user.id &&
      s.lockExpiresAt &&
      new Date(s.lockExpiresAt).getTime() > nowMs
  );

  const soonestExpiry = myLockedSeats.reduce((min, s) => {
    const t = new Date(s.lockExpiresAt).getTime();
    return min === null || t < min ? t : min;
  }, null);
  const remainingSec = soonestExpiry ? Math.max(0, Math.floor((soonestExpiry - nowMs) / 1000)) : 0;

  const handleSeatClick = async (seat, visualState) => {
    if (!user) {
      showToast("Please sign in to lock and book seats.", "warning");
      navigate("/login");
      return;
    }

    setPendingSeatId(seat._id);
    try {
      const endpoint = visualState === "MINE" ? "/seats/release" : "/seats/lock";
      const res = await api.post(endpoint, { seatId: seat._id });
      const updated = res.data.seat;
      setSeats((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      showToast(
        visualState === "MINE"
          ? `Released seat ${seat.seatLabel}.`
          : `Locked seat ${seat.seatLabel} for 5 minutes.`,
        visualState === "MINE" ? "info" : "success"
      );
    } catch (err) {
      showToast(err.response?.data?.message || "Could not update seat lock.", "error");
      fetchEvent();
    } finally {
      setPendingSeatId(null);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#121215]" />
      </main>
    );
  }

  if (!event) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6">
        <p className="text-[#52525B] dark:text-[#A1A1AA]">Event not found.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#52525B] transition hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </button>

      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-editorial md:flex-row md:items-center dark:border-white/[0.08] dark:bg-[#121215] dark:shadow-none">
        <div>
          <span className="inline-flex rounded-full border border-blue-600/20 bg-blue-600/10 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB] dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-[#3B82F6]">
            {event.category}
          </span>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#FAFAFA]">
            {event.title}
          </h1>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" />
              {new Date(event.date).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#10B981]" />
              {event.venue}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (user ? setRaceOpen(true) : navigate("/login"))}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
        >
          <Flame className="h-4 w-4 text-[#F59E0B]" />
          Test Concurrency (20 Parallel Requests)
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SeatGrid
            seats={seats}
            currentUserId={user?.id}
            pendingSeatId={pendingSeatId}
            onSeatClick={handleSeatClick}
          />
        </div>
        <SelectionSidebar
          selectedSeats={myLockedSeats}
          remainingSec={remainingSec}
          onCheckout={() => setCheckoutOpen(true)}
        />
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        event={event}
        selectedSeats={myLockedSeats}
        onBookingSuccess={(booking) => {
          setCheckoutOpen(false);
          setConfirmedBooking(booking);
          fetchEvent();
        }}
      />
      <RaceSimulatorModal
        open={raceOpen}
        onClose={() => setRaceOpen(false)}
        seats={seats}
        onRefreshSeats={fetchEvent}
      />
      <TicketModal
        open={Boolean(confirmedBooking)}
        onClose={() => setConfirmedBooking(null)}
        booking={confirmedBooking}
      />
    </main>
  );
}
