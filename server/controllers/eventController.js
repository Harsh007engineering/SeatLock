import Event from "../models/Event.js";
import Seat from "../models/Seat.js";

// Fetch upcoming events with optional search/category filters and live seat availability counts
export const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { venue: regex }, { description: regex }];
    }

    const events = await Event.find(filter).sort({ date: 1 }).lean();
    const eventIds = events.map((ev) => ev._id);
    const now = new Date();

    // Aggregate Seat counts in one query instead of N+1 queries per event; expired locks count as available
    const seatStats = await Seat.aggregate([
      { $match: { eventId: { $in: eventIds } } },
      {
        $group: {
          _id: "$eventId",
          totalSeats: { $sum: 1 },
          availableSeats: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$status", "AVAILABLE"] },
                    {
                      $and: [
                        { $eq: ["$status", "LOCKED"] },
                        { $lt: ["$lockExpiresAt", now] },
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          minPrice: { $min: "$price" },
        },
      },
    ]);

    const statsMap = new Map(seatStats.map((s) => [s._id.toString(), s]));

    const enriched = events.map((ev) => {
      const stats = statsMap.get(ev._id.toString()) || {
        totalSeats: ev.rows * ev.cols,
        availableSeats: 0,
        minPrice: 0,
      };
      return { ...ev, ...stats };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events.", error: error.message });
  }
};

// Fetch a single event and its ordered seat map, releasing any stale locks on read for instant UI accuracy
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const now = new Date();

    // Clear expired locks lazily on read so users never see ghost locks between background cleanup ticks
    await Seat.updateMany(
      { eventId: event._id, status: "LOCKED", lockExpiresAt: { $lt: now } },
      { $set: { status: "AVAILABLE", lockedBy: null, lockExpiresAt: null } }
    );

    const seats = await Seat.find({ eventId: event._id }).sort({ row: 1, col: 1 }).lean();

    res.json({ event, seats });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch event details.", error: error.message });
  }
};
