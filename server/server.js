import dotenv from "dotenv";
import cors from "cors";
import express from "express";
import connectDB from "./config/db.js";
import Seat from "./models/Seat.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import seatRoutes from "./routes/seatRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Restrict CORS to the configured React frontend origin so browser requests are cleanly authorized
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Parse incoming JSON request bodies for API controllers
app.use(express.json());

// Health-check endpoint to verify API availability quickly
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "SeatLock API", timestamp: new Date().toISOString() });
});

// Mount modular MVC route groups
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

// Connect to MongoDB, start HTTP server, and schedule zero-Redis background lock expiration cleanup
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`SeatLock server running on http://localhost:${PORT}`);
  });

  // Every 60 seconds, reset any expired LOCKED seats back to AVAILABLE so abandoned carts never hold inventory
  setInterval(async () => {
    try {
      const result = await Seat.updateMany(
        { status: "LOCKED", lockExpiresAt: { $lt: new Date() } },
        { $set: { status: "AVAILABLE", lockedBy: null, lockExpiresAt: null } }
      );
      if (result.modifiedCount > 0) {
        console.log(`[LockCleanup] Released ${result.modifiedCount} expired seat lock(s).`);
      }
    } catch (error) {
      console.error("[LockCleanup] Error releasing expired locks:", error.message);
    }
  }, 60 * 1000);
};

startServer();
