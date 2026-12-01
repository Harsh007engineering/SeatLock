import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import Seat from "../models/Seat.js";

// Compute platform-wide and per-event revenue, bookings, and occupancy via MongoDB Aggregation Pipelines
export const getAnalytics = async (req, res) => {
  try {
    // Aggregate confirmed bookings grouped by eventId for revenue & booking totals
    const bookingAgg = await Booking.aggregate([
      { $match: { status: "CONFIRMED" } },
      {
        $group: {
          _id: "$eventId",
          confirmedBookings: { $sum: 1 },
          revenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    // Aggregate seat inventory grouped by eventId for occupancy percentages
    const seatAgg = await Seat.aggregate([
      {
        $group: {
          _id: "$eventId",
          totalSeats: { $sum: 1 },
          bookedSeats: {
            $sum: { $cond: [{ $eq: ["$status", "BOOKED"] }, 1, 0] },
          },
        },
      },
    ]);

    const events = await Event.find().sort({ date: 1 }).lean();
    const bookingMap = new Map(bookingAgg.map((b) => [b._id.toString(), b]));
    const seatMap = new Map(seatAgg.map((s) => [s._id.toString(), s]));

    let totalRevenue = 0;
    let totalConfirmedBookings = 0;
    let totalSeatsAll = 0;
    let bookedSeatsAll = 0;

    const perEvent = events.map((ev) => {
      const id = ev._id.toString();
      const b = bookingMap.get(id) || { confirmedBookings: 0, revenue: 0 };
      const s = seatMap.get(id) || { totalSeats: 0, bookedSeats: 0 };

      totalRevenue += b.revenue;
      totalConfirmedBookings += b.confirmedBookings;
      totalSeatsAll += s.totalSeats;
      bookedSeatsAll += s.bookedSeats;

      const occupancyPct = s.totalSeats > 0 ? Math.round((s.bookedSeats / s.totalSeats) * 100) : 0;

      return {
        eventId: ev._id,
        title: ev.title,
        category: ev.category,
        date: ev.date,
        confirmedBookings: b.confirmedBookings,
        revenue: b.revenue,
        bookedSeats: s.bookedSeats,
        totalSeats: s.totalSeats,
        occupancyPct,
      };
    });

    const overallOccupancyPct =
      totalSeatsAll > 0 ? Math.round((bookedSeatsAll / totalSeatsAll) * 100) : 0;

    res.json({
      summary: {
        totalRevenue,
        totalConfirmedBookings,
        overallOccupancyPct,
        bookedSeatsAll,
        totalSeatsAll,
      },
      perEvent,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load admin analytics.", error: error.message });
  }
};

// Create a new event and bulk-insert its theater seat grid (Rows A-B = VIP, remaining rows = Regular)
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      date,
      imageUrl,
      rows,
      cols,
      vipPrice,
      regularPrice,
    } = req.body;

    if (!title || !description || !category || !venue || !date || !rows || !cols) {
      return res.status(400).json({ message: "All required event fields must be provided." });
    }

    const rowCount = Number(rows);
    const colCount = Number(cols);
    const vip = Number(vipPrice) || 120;
    const regular = Number(regularPrice) || 60;

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      venue: venue.trim(),
      date: new Date(date),
      imageUrl: imageUrl?.trim() || "",
      rows: rowCount,
      cols: colCount,
      createdBy: req.user.id,
    });

    const seatDocs = [];
    for (let r = 1; r <= rowCount; r++) {
      const rowLetter = String.fromCharCode(64 + r);
      const isVip = r <= 2; // Rows A & B are VIP front-row tiers
      for (let c = 1; c <= colCount; c++) {
        seatDocs.push({
          eventId: event._id,
          seatLabel: `${rowLetter}${c}`,
          row: r,
          col: c,
          tier: isVip ? "VIP" : "Regular",
          price: isVip ? vip : regular,
          status: "AVAILABLE",
        });
      }
    }

    // Bulk-insert all seat documents in one round-trip for speed
    await Seat.insertMany(seatDocs);

    res.status(201).json({ event, seatsCreated: seatDocs.length });
  } catch (error) {
    res.status(500).json({ message: "Failed to create event.", error: error.message });
  }
};

// Verify a bookingCode at the venue gate and atomically mark checkedIn: true (rejects duplicates)
export const checkInTicket = async (req, res) => {
  try {
    const rawCode = req.body.bookingCode;
    if (!rawCode || !rawCode.trim()) {
      return res.status(400).json({ message: "bookingCode is required." });
    }

    const bookingCode = rawCode.trim().toUpperCase();
    const existing = await Booking.findOne({ bookingCode })
      .populate("eventId")
      .populate("userId", "name email");

    if (!existing) {
      return res.status(404).json({ message: `No ticket found with code ${bookingCode}.` });
    }

    if (existing.status !== "CONFIRMED") {
      return res.status(409).json({
        message: `Ticket ${bookingCode} was CANCELLED and cannot be checked in.`,
        booking: existing,
      });
    }

    if (existing.checkedIn) {
      return res.status(409).json({
        message: `Duplicate check-in blocked: ${bookingCode} has already been scanned.`,
        booking: existing,
      });
    }

    // Atomic check-in guard prevents two gate scanners from admitting the same ticket concurrently
    const updated = await Booking.findOneAndUpdate(
      { _id: existing._id, status: "CONFIRMED", checkedIn: false },
      { $set: { checkedIn: true } },
      { new: true }
    )
      .populate("eventId")
      .populate("userId", "name email");

    if (!updated) {
      return res.status(409).json({ message: `Duplicate check-in blocked for ${bookingCode}.` });
    }

    res.json({ message: `Check-in successful for ${bookingCode}.`, booking: updated });
  } catch (error) {
    res.status(500).json({ message: "Ticket check-in failed.", error: error.message });
  }
};
