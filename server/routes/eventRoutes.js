import express from "express";
import { getEventById, getEvents } from "../controllers/eventController.js";

const router = express.Router();

// Public event catalog endpoint with search, category filtering, and live available-seat counts
router.get("/", getEvents);

// Public event detail endpoint returning event metadata and sorted theater seat grid
router.get("/:id", getEventById);

export default router;
