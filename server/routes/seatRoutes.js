import express from "express";
import {
  lockSeat,
  releaseSeat,
  resetSimulatedSeat,
  simulateRace,
} from "../controllers/seatController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Protected atomic lock endpoint so only authenticated users can hold seats for 5 minutes
router.post("/lock", auth, lockSeat);

// Protected release endpoint so a user can deselect a seat they currently hold
router.post("/release", auth, releaseSeat);

// Protected concurrency stress-test endpoint firing 20 parallel atomic lock requests on one seat
router.post("/simulate-race", auth, simulateRace);

// Protected helper to clear a simulated seat lock back to AVAILABLE for repeat demos
router.post("/reset-sim", auth, resetSimulatedSeat);

export default router;
