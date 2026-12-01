import mongoose from "mongoose";
import Seat from "../models/Seat.js";

const LOCK_DURATION_MS = 5 * 60 * 1000;

// Atomically lock a single seat for 5 minutes; succeeds only if AVAILABLE or lock already expired
export const lockSeat = async (req, res) => {
  try {
    const { seatId } = req.body;
    if (!seatId) {
      return res.status(400).json({ message: "seatId is required." });
    }

    const now = new Date();
    const lockExpiresAt = new Date(Date.now() + LOCK_DURATION_MS);

    // Single atomic findOneAndUpdate guarantees only one concurrent request can claim an available/expired seat
    const seat = await Seat.findOneAndUpdate(
      {
        _id: seatId,
        $or: [
          { status: "AVAILABLE" },
          { status: "LOCKED", lockExpiresAt: { $lt: now } },
        ],
      },
      {
        $set: {
          status: "LOCKED",
          lockedBy: req.user.id,
          lockExpiresAt,
        },
      },
      { new: true }
    );

    if (!seat) {
      return res.status(409).json({ message: "Seat is already locked or booked." });
    }

    res.json({ seat });
  } catch (error) {
    res.status(500).json({ message: "Failed to lock seat.", error: error.message });
  }
};

// Release a seat currently locked by the requesting user so they can deselect it before checkout
export const releaseSeat = async (req, res) => {
  try {
    const { seatId } = req.body;
    if (!seatId) {
      return res.status(400).json({ message: "seatId is required." });
    }

    // Match lockedBy: req.user.id atomically so a user can never unlock someone else's seat
    const seat = await Seat.findOneAndUpdate(
      {
        _id: seatId,
        status: "LOCKED",
        lockedBy: req.user.id,
      },
      {
        $set: {
          status: "AVAILABLE",
          lockedBy: null,
          lockExpiresAt: null,
        },
      },
      { new: true }
    );

    if (!seat) {
      return res.status(409).json({ message: "Seat is not locked by you or was already released." });
    }

    res.json({ seat });
  } catch (error) {
    res.status(500).json({ message: "Failed to release seat.", error: error.message });
  }
};

// Fire 20 parallel atomic findOneAndUpdate requests on one seat to prove zero double-locks under race conditions
export const simulateRace = async (req, res) => {
  try {
    const { seatId } = req.body;
    if (!seatId) {
      return res.status(400).json({ message: "seatId is required." });
    }

    const now = new Date();
    const targetSeat = await Seat.findById(seatId).lean();
    if (!targetSeat) {
      return res.status(404).json({ message: "Seat not found." });
    }

    const isAvailable =
      targetSeat.status === "AVAILABLE" ||
      (targetSeat.status === "LOCKED" && targetSeat.lockExpiresAt < now);

    if (!isAvailable) {
      return res.status(409).json({
        message: `Seat ${targetSeat.seatLabel} is currently ${targetSeat.status}. Pick an AVAILABLE seat for the race simulation.`,
      });
    }

    const totalRequests = 20;
    const raceStart = Date.now();
    const lockExpiresAt = new Date(raceStart + 2 * 60 * 1000);

    // Build 20 distinct synthetic contenders that all fire findOneAndUpdate at the exact same instant via Promise.all
    const contenders = Array.from({ length: totalRequests }, (_, idx) => ({
      requestIndex: idx + 1,
      userLabel: `SimUser-${String(idx + 1).padStart(2, "0")}`,
      userId: new mongoose.Types.ObjectId(),
    }));

    const logs = await Promise.all(
      contenders.map(async (contender) => {
        const reqStart = Date.now();

        // Identical atomic lock query used in production lockSeat endpoint
        const claimed = await Seat.findOneAndUpdate(
          {
            _id: seatId,
            $or: [
              { status: "AVAILABLE" },
              { status: "LOCKED", lockExpiresAt: { $lt: new Date(raceStart) } },
            ],
          },
          {
            $set: {
              status: "LOCKED",
              lockedBy: contender.userId,
              lockExpiresAt,
            },
          },
          { new: true }
        );

        const latencyMs = Date.now() - reqStart;
        if (claimed) {
          return {
            requestIndex: contender.requestIndex,
            userLabel: contender.userLabel,
            status: 200,
            outcome: "LOCK_ACQUIRED",
            latencyMs,
          };
        }

        return {
          requestIndex: contender.requestIndex,
          userLabel: contender.userLabel,
          status: 409,
          outcome: "BLOCKED_CONFLICT",
          latencyMs,
        };
      })
    );

    const durationMs = Date.now() - raceStart;
    const winners = logs.filter((entry) => entry.status === 200);
    const blockedConflict = logs.length - winners.length;

    res.json({
      seatId: targetSeat._id,
      seatLabel: targetSeat.seatLabel,
      totalRequests,
      succeeded: winners.length,
      blockedConflict,
      winningUser: winners[0]?.userLabel || null,
      durationMs,
      logs,
    });
  } catch (error) {
    res.status(500).json({ message: "Race simulation failed.", error: error.message });
  }
};

// Reset a simulated locked seat back to AVAILABLE so presenters can re-run demos cleanly
export const resetSimulatedSeat = async (req, res) => {
  try {
    const { seatId } = req.body;
    if (!seatId) {
      return res.status(400).json({ message: "seatId is required." });
    }

    // Only reset LOCKED seats; never allow resetting an already BOOKED seat
    const seat = await Seat.findOneAndUpdate(
      { _id: seatId, status: "LOCKED" },
      { $set: { status: "AVAILABLE", lockedBy: null, lockExpiresAt: null } },
      { new: true }
    );

    if (!seat) {
      return res.status(409).json({ message: "Seat is not in LOCKED state (cannot reset BOOKED seats)." });
    }

    res.json({ seat });
  } catch (error) {
    res.status(500).json({ message: "Failed to reset simulated seat.", error: error.message });
  }
};
