import mongoose from "mongoose";

// Separate Seat collection allows single-document atomic findOneAndUpdate locks without locking the whole Event
const seatSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  seatLabel: {
    type: String,
    required: true,
    trim: true,
  },
  row: {
    type: Number,
    required: true,
  },
  col: {
    type: Number,
    required: true,
  },
  tier: {
    type: String,
    enum: ["VIP", "Regular"],
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ["AVAILABLE", "LOCKED", "BOOKED"],
    default: "AVAILABLE",
  },
  lockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  lockExpiresAt: {
    type: Date,
    default: null,
  },
});

// Enforce unique seat labels within each event and speed up event seat-map queries
seatSchema.index({ eventId: 1, seatLabel: 1 }, { unique: true });

export default mongoose.model("Seat", seatSchema);
