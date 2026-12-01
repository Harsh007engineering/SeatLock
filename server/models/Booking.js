import mongoose from "mongoose";

// Booking record with unique idempotencyKey to guarantee exactly-once ticket creation on network retries
const bookingSchema = new mongoose.Schema({
  bookingCode: {
    type: String,
    required: true,
    unique: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  seatIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seat",
      required: true,
    },
  ],
  seatLabels: [
    {
      type: String,
      required: true,
    },
  ],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ["CONFIRMED", "CANCELLED"],
    default: "CONFIRMED",
  },
  idempotencyKey: {
    type: String,
    required: true,
  },
  checkedIn: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Unique index prevents race conditions from creating duplicate bookings for the same checkout session
bookingSchema.index({ idempotencyKey: 1 }, { unique: true });

export default mongoose.model("Booking", bookingSchema);
