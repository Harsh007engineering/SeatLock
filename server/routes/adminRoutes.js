import express from "express";
import {
  checkInTicket,
  createEvent,
  getAnalytics,
} from "../controllers/adminController.js";
import adminOnly from "../middleware/adminOnly.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Chain auth before adminOnly on every admin route so unauthenticated or non-admin callers are blocked
router.get("/analytics", auth, adminOnly, getAnalytics);

// Admin-only event creation endpoint that also bulk-generates the event's Seat grid
router.post("/events", auth, adminOnly, createEvent);

// Admin-only gate scanner endpoint to validate bookingCode and prevent duplicate check-ins
router.post("/checkin", auth, adminOnly, checkInTicket);

export default router;
