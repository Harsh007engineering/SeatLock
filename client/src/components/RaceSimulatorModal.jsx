import { useEffect, useState } from "react";
import { Flame, Loader2, RotateCcw, ShieldAlert, Terminal, Trophy } from "lucide-react";
import api from "../api/axios";
import { showToast } from "../utils/toast";
import ModalDialog from "./ModalDialog";

export default function RaceSimulatorModal({ open, onClose, seats, onRefreshSeats }) {
  const availableSeats = seats.filter(
    (s) => s.status === "AVAILABLE" || (s.status === "LOCKED" && new Date(s.lockExpiresAt) < new Date())
  );

  const [selectedSeatId, setSelectedSeatId] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (open) {
      setResult(null);
      setSelectedSeatId(availableSeats[0]?._id || "");
    }
  }, [open]);

  const handleRunTest = async () => {
    if (!selectedSeatId) {
      showToast("Pick an available seat to run the race test.", "warning");
      return;
    }
    setRunning(true);
    setResult(null);
    try {
      const res = await api.post("/seats/simulate-race", { seatId: selectedSeatId });
      setResult(res.data);
      onRefreshSeats();
      showToast(
        `Race complete on ${res.data.seatLabel}: 1 winner, ${res.data.blockedConflict} blocked!`,
        "success"
      );
    } catch (err) {
      showToast(err.response?.data?.message || "Race simulation failed.", "error");
    } finally {
      setRunning(false);
    }
  };

  const handleResetSeat = async () => {
    if (!result?.seatId) return;
    try {
      await api.post("/seats/reset-sim", { seatId: result.seatId });
      showToast(`Seat ${result.seatLabel} reset to AVAILABLE.`, "info");
      setSelectedSeatId(result.seatId);
      setResult(null);
      onRefreshSeats();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to reset seat.", "error");
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Concurrency Observability Console"
      titleId="race-modal-title"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#18181C]">
          <span className="inline-flex items-center gap-2 font-mono text-[#52525B] dark:text-[#A1A1AA]">
            <Terminal className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
            POST /api/seats/simulate-race
          </span>
          <span className="rounded-md bg-blue-600/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB] dark:bg-blue-500/15 dark:text-[#3B82F6]">
            20x Promise.all
          </span>
        </div>

        <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
          Fires 20 simultaneous atomic{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-[#2563EB] dark:bg-[#18181C] dark:text-[#3B82F6]">
            Seat.findOneAndUpdate()
          </code>{" "}
          requests on the same seat to verify zero double-locks under contention.
        </p>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <select
            aria-label="Choose available seat for stress test"
            value={selectedSeatId}
            onChange={(e) => setSelectedSeatId(e.target.value)}
            className="flex-1 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 font-mono text-sm text-[#09090B] focus:border-[#2563EB] focus:outline-none dark:border-white/[0.08] dark:bg-[#18181C] dark:text-[#FAFAFA] dark:focus:border-[#3B82F6]"
          >
            {availableSeats.length === 0 && <option value="">No AVAILABLE seats left</option>}
            {availableSeats.map((seat) => (
              <option key={seat._id} value={seat._id}>
                Seat {seat.seatLabel} — {seat.tier} (${seat.price})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={running || !selectedSeatId}
            onClick={handleRunTest}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flame className="h-4 w-4" />}
            Run Stress Test
          </button>
        </div>

        {result && (
          <div className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFB] p-4 dark:border-white/[0.08] dark:bg-[#09090B]">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="flex items-center justify-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <Trophy className="h-3.5 w-3.5" /> Winner (200)
                </p>
                <p className="font-mono mt-1 text-2xl font-bold tabular-nums text-[#09090B] dark:text-white">
                  {result.succeeded}
                </p>
                <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-300">
                  {result.winningUser}
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                <p className="flex items-center justify-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                  <ShieldAlert className="h-3.5 w-3.5" /> Blocked (409)
                </p>
                <p className="font-mono mt-1 text-2xl font-bold tabular-nums text-[#09090B] dark:text-white">
                  {result.blockedConflict}
                </p>
                <p className="text-[11px] text-rose-600 dark:text-rose-300">Zero double-locks</p>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-3 dark:border-white/[0.08] dark:bg-[#121215]">
                <p className="font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Seat {result.seatLabel}
                </p>
                <p className="font-mono mt-1 text-2xl font-bold tabular-nums text-[#2563EB] dark:text-[#3B82F6]">
                  {result.durationMs}ms
                </p>
                <p className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  {result.totalRequests} parallel ops
                </p>
              </div>
            </div>

            {/* Observability execution trace table */}
            <div className="max-h-56 overflow-y-auto rounded-xl border border-zinc-800 bg-[#09090B] divide-y divide-white/[0.06] font-mono text-xs text-zinc-300">
              {result.logs.map((log) => (
                <div key={log.requestIndex} className="flex items-center justify-between px-3.5 py-2">
                  <span className="tabular-nums">
                    <span className="text-zinc-500">#{String(log.requestIndex).padStart(2, "0")}</span>{" "}
                    <span className="text-zinc-100">{log.userLabel}</span>
                  </span>
                  <span className="flex items-center gap-3 tabular-nums">
                    <span className="text-zinc-500">{log.latencyMs}ms</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        log.status === 200
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {log.status} {log.outcome}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetSeat}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-[#121215] dark:text-[#FAFAFA] dark:hover:bg-[#18181C]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulated Seat ({result.seatLabel}) Back to AVAILABLE
            </button>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
