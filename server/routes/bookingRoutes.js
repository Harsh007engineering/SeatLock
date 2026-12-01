import express from "express";
import {
  cancelBooking,
  confirmBooking,
  getMyBookings,
} from "../controllers/bookingController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Protected idempotent checkout endpoint that converts user-locked seats into a confirmed Booking
router.post("/confirm", auth, confirmBooking);

// Protected endpoint returning the authenticated user's confirmed and cancelled passes
router.get("/my", auth, getMyBookings);

// Protected cancellation endpoint that voids a confirmed booking and frees its seats
router.post("/:id/cancel", auth, cancelBooking);

export default router;
