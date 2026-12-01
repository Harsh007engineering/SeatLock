import mongoose from "mongoose";

// Event metadata; seat inventory is stored in a separate Seat collection for atomic per-seat locking
const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ["Concert", "Tech", "Workshop", "Comedy"],
    required: true,
  },
  venue: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  rows: {
    type: Number,
    required: true,
    min: 1,
    max: 12,
  },
  cols: {
    type: Number,
    required: true,
    min: 1,
    max: 16,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

export default mongoose.model("Event", eventSchema);
