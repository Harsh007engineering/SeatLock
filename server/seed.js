import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Booking from "./models/Booking.js";
import Event from "./models/Event.js";
import Seat from "./models/Seat.js";
import User from "./models/User.js";

dotenv.config();

// Helper to build 40 seats (5 rows x 8 cols): Rows A-B = VIP, Rows C-E = Regular
const buildSeatsForEvent = (eventId, vipPrice, regularPrice, preBookedLabels = []) => {
  const bookedSet = new Set(preBookedLabels);
  const seats = [];

  for (let r = 1; r <= 5; r++) {
    const rowLetter = String.fromCharCode(64 + r);
    const isVip = r <= 2;
    for (let c = 1; c <= 8; c++) {
      const seatLabel = `${rowLetter}${c}`;
      seats.push({
        eventId,
        seatLabel,
        row: r,
        col: c,
        tier: isVip ? "VIP" : "Regular",
        price: isVip ? vipPrice : regularPrice,
        status: bookedSet.has(seatLabel) ? "BOOKED" : "AVAILABLE",
        lockedBy: null,
        lockExpiresAt: null,
      });
    }
  }

  return seats;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing collections so npm run seed produces a clean, deterministic demo state
    await Promise.all([
      Booking.deleteMany({}),
      Seat.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [adminHash, userHash] = await Promise.all([
      bcrypt.hash("admin123", 10),
      bcrypt.hash("user123", 10),
    ]);

    const admin = await User.create({
      name: "Alex Rivera (Admin)",
      email: "admin@seatlock.dev",
      passwordHash: adminHash,
      role: "admin",
    });

    const demoUser = await User.create({
      name: "Jordan Lee",
      email: "user@seatlock.dev",
      passwordHash: userHash,
      role: "user",
    });

    const now = Date.now();
    const daysFromNow = (days) => new Date(now + days * 24 * 60 * 60 * 1000);

    const eventsData = [
      {
        title: "Neon Horizon: Synthwave Live",
        description:
          "An immersive analog synth and laser concert featuring Midnight Telemetry and guests in full spatial audio.",
        category: "Concert",
        venue: "Prism Arena, Downtown",
        date: daysFromNow(12),
        imageUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
        rows: 5,
        cols: 8,
        vipPrice: 145,
        regularPrice: 75,
        preBooked: ["A3", "A4", "B5", "C2", "C3", "D6"],
      },
      {
        title: "Systems at Scale Summit 2027",
        description:
          "Deep-dive engineering keynotes on distributed databases, zero-downtime deploys, and high-throughput concurrency.",
        category: "Tech",
        venue: "Vertex Convention Hall, Hall B",
        date: daysFromNow(21),
        imageUrl:
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        rows: 5,
        cols: 8,
        vipPrice: 180,
        regularPrice: 95,
        preBooked: ["A1", "A2", "B4", "C4", "C5", "E7", "E8"],
      },
      {
        title: "Late Night Code & Standup",
        description:
          "Sharp observational comedy about startup life, on-call pages at 3 AM, and production outages—no slides allowed.",
        category: "Comedy",
        venue: "The Velvet Brick Theater",
        date: daysFromNow(7),
        imageUrl:
          "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80",
        rows: 5,
        cols: 8,
        vipPrice: 90,
        regularPrice: 45,
        preBooked: ["A4", "A5", "B3", "D4", "D5"],
      },
    ];

    for (let i = 0; i < eventsData.length; i++) {
      const item = eventsData[i];
      const event = await Event.create({
        title: item.title,
        description: item.description,
        category: item.category,
        venue: item.venue,
        date: item.date,
        imageUrl: item.imageUrl,
        rows: item.rows,
        cols: item.cols,
        createdBy: admin._id,
      });

      const seats = buildSeatsForEvent(
        event._id,
        item.vipPrice,
        item.regularPrice,
        item.preBooked
      );
      const insertedSeats = await Seat.insertMany(seats);

      // Create realistic confirmed bookings matching pre-booked seats so Analytics and My Bookings look alive
      const bookedDocs = insertedSeats.filter((s) => s.status === "BOOKED");
      const firstHalf = bookedDocs.slice(0, 2);
      const secondHalf = bookedDocs.slice(2);

      if (firstHalf.length > 0) {
        await Booking.create({
          bookingCode: `SL-SEED${i + 1}A`,
          userId: demoUser._id,
          eventId: event._id,
          seatIds: firstHalf.map((s) => s._id),
          seatLabels: firstHalf.map((s) => s.seatLabel),
          totalAmount: firstHalf.reduce((sum, s) => sum + s.price, 0),
          status: "CONFIRMED",
          idempotencyKey: `seed-booking-demo-${i + 1}`,
          checkedIn: i === 2, // One sample pass already checked in for demo testing
        });
      }

      if (secondHalf.length > 0) {
        await Booking.create({
          bookingCode: `SL-SEED${i + 1}B`,
          userId: admin._id,
          eventId: event._id,
          seatIds: secondHalf.map((s) => s._id),
          seatLabels: secondHalf.map((s) => s.seatLabel),
          totalAmount: secondHalf.reduce((sum, s) => sum + s.price, 0),
          status: "CONFIRMED",
          idempotencyKey: `seed-booking-admin-${i + 1}`,
          checkedIn: false,
        });
      }
    }

    console.log("Seeded 2 users (admin@seatlock.dev, user@seatlock.dev), 3 events, and 120 seats.");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
