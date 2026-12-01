import crypto from "crypto";
import Booking from "../models/Booking.js";
import Seat from "../models/Seat.js";

// Generate a short, human-readable booking pass code (e.g., SL-8492A1)
const generateBookingCode = () => `SL-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

// Confirm locked seats into a permanent Booking using idempotencyKey for safe duplicate/retry handling
export const confirmBooking = async (req, res) => {
  try {
    const { eventId, seatIds, idempotencyKey } = req.body;

    if (!eventId || !Array.isArray(seatIds) || seatIds.length === 0 || !idempotencyKey) {
      return res.status(400).json({
        message: "eventId, non-empty seatIds array, and idempotencyKey are required.",
      });
    }

    // 1. Idempotency fast-path: return the original booking if this checkout key already succeeded
    const existingBooking = await Booking.findOne({ idempotencyKey }).populate("eventId");
    if (existingBooking) {
      return res.status(200).json({ booking: existingBooking, idempotentReplay: true });
    }

    const now = new Date();
    const seats = await Seat.find({ _id: { $in: seatIds }, eventId });

    if (seats.length !== seatIds.length) {
      return res.status(400).json({ message: "One or more selected seats do not belong to this event." });
    }

    // 2. Verify every requested seat is still actively LOCKED by the current user
    const allLockedByMe = seats.every(
      (s) =>
        s.status === "LOCKED" &&
        s.lockedBy &&
        s.lockedBy.toString() === req.user.id &&
        s.lockExpiresAt &&
        s.lockExpiresAt > now
    );

    if (!allLockedByMe) {
      // Handle parallel duplicate requests racing at the exact same millisecond before Booking was inserted
      const racedBooking = await Booking.findOne({ idempotencyKey }).populate("eventId");
      if (racedBooking) {
        return res.status(200).json({ booking: racedBooking, idempotentReplay: true });
      }
      return res.status(409).json({
        message: "One or more seat locks have expired or belong to another user. Please re-select.",
      });
    }

    // 3. Never trust client prices—recalculate totalAmount strictly from database Seat documents
    const totalAmount = seats.reduce((sum, s) => sum + s.price, 0);
    const seatLabels = seats.map((s) => s.seatLabel);

    // 4. Atomically transition only seats still locked by this user to BOOKED
    const seatUpdate = await Seat.updateMany(
      {
        _id: { $in: seatIds },
        status: "LOCKED",
        lockedBy: req.user.id,
        lockExpiresAt: { $gt: now },
      },
      {
        $set: { status: "BOOKED", lockedBy: null, lockExpiresAt: null },
      }
    );

    if (seatUpdate.modifiedCount !== seatIds.length) {
      const racedBooking = await Booking.findOne({ idempotencyKey }).populate("eventId");
      if (racedBooking) {
        return res.status(200).json({ booking: racedBooking, idempotentReplay: true });
      }
      return res.status(409).json({
        message: "Seat state changed during confirmation. Please refresh the seat map.",
      });
    }

    // 5. Create the Booking; unique index on idempotencyKey protects against simultaneous insert races
    try {
      const created = await Booking.create({
        bookingCode: generateBookingCode(),
        userId: req.user.id,
        eventId,
        seatIds,
        seatLabels,
        totalAmount,
        status: "CONFIRMED",
        idempotencyKey,
      });

      const populated = await Booking.findById(created._id).populate("eventId");
      return res.status(201).json({ booking: populated, idempotentReplay: false });
    } catch (err) {
      if (err.code === 11000) {
        const duplicate = await Booking.findOne({ idempotencyKey }).populate("eventId");
        if (duplicate) {
          return res.status(200).json({ booking: duplicate, idempotentReplay: true });
        }
      }
      throw err;
    }
  } catch (error) {
    res.status(500).json({ message: "Booking confirmation failed.", error: error.message });
  }
};

// Return all bookings belonging to the authenticated user, newest first
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("eventId")
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Failed to load bookings.", error: error.message });
  }
};

// Cancel a confirmed booking owned by the user and return its seats back to AVAILABLE
export const cancelBooking = async (req, res) => {
  try {
    // Atomically flip CONFIRMED -> CANCELLED only for the owner so double-cancellations are prevented
    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
        status: "CONFIRMED",
      },
      { $set: { status: "CANCELLED" } },
      { new: true }
    ).populate("eventId");

    if (!booking) {
      return res.status(404).json({ message: "Confirmed booking not found for this account." });
    }

    // Release booked seats back into the available pool
    await Seat.updateMany(
      { _id: { $in: booking.seatIds } },
      { $set: { status: "AVAILABLE", lockedBy: null, lockExpiresAt: null } }
    );

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel booking.", error: error.message });
  }
};
