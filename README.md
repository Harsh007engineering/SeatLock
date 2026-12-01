# SeatLock

SeatLock is an event ticketing and seat-reservation engine built on MongoDB, Express, React, and Node.js. It handles concurrent seat selection, timed cart holds, idempotent checkout retries, and venue check-in without requiring Redis or a distributed lock service.

## How Concurrency Is Handled

Standard check-then-write flows (`findById` followed by `save`) break under concurrent load because two requests can read `status: "AVAILABLE"` before either writes. SeatLock avoids this in three places:

1. **Atomic Seat Locking (`POST /api/seats/lock`)**
   Each seat is stored in its own `Seat` document rather than embedded inside `Event`, preventing write contention between users booking different seats for the same event. Locking runs inside a single `Seat.findOneAndUpdate()` query:

   ```js
   Seat.findOneAndUpdate(
     {
       _id: seatId,
       $or: [
         { status: "AVAILABLE" },
         { status: "LOCKED", lockExpiresAt: { $lt: now } },
       ],
     },
     { $set: { status: "LOCKED", lockedBy: req.user.id, lockExpiresAt } },
     { new: true }
   );
   ```

   MongoDB's document-level write lock ensures only one caller matches and transitions the seat; competing callers receive `null` and HTTP `409 Conflict`. Expired holds are cleared lazily when an event loads and swept every 60 seconds by a background interval in `server/server.js`.

2. **Idempotent Checkout (`POST /api/bookings/confirm`)**
   Each checkout dialog generates a client-side UUID `idempotencyKey` backed by a unique index on `Booking.idempotencyKey`. Duplicate requests (e.g., double clicks or network retries) return HTTP `200` with `{ idempotentReplay: true }` and the original booking rather than issuing duplicate tickets. Concurrent millisecond-level duplicates that hit MongoDB error `11000` fall back to querying and returning the winning booking. Ticket totals are always recalculated on the server from the `Seat` collection.

3. **20-Request Contention Simulator (`POST /api/seats/simulate-race`)**
   From any event page, authenticated users can run 20 parallel `findOneAndUpdate` lock attempts via `Promise.all` against a single available seat to observe `1` winner (`200 OK`) and `19` blocked attempts (`409 Conflict`) with per-request latency logs.

## Tech Stack

- **Backend (`/server`)**: Node.js (ESM), Express, Mongoose, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Frontend (`/client`)**: React 18, Vite, React Router, Axios, Tailwind CSS (`darkMode: 'class'`), Framer Motion, `lucide-react`, `qrcode.react`
- **Database**: MongoDB (4 collections: `User`, `Event`, `Seat`, `Booking`)

## Project Layout

```text
SeatLock/
├── server/
│   ├── config/db.js          # Shared Mongoose connection
│   ├── models/               # User, Event, Seat, Booking schemas & indexes
│   ├── middleware/           # JWT auth and adminOnly RBAC guards
│   ├── controllers/          # Flat MVC handlers for auth, events, seats, bookings, admin
│   ├── routes/               # Express route definitions
│   ├── seed.js               # Resets DB and seeds demo accounts, 3 events, 120 seats
│   └── server.js             # Express app + 60s expired-lock cleanup sweep
├── client/
│   ├── src/api/axios.js      # Axios client with JWT Bearer interceptor
│   ├── src/context/          # AuthContext (session) and ThemeContext (light/dark)
│   ├── src/components/       # Logo, SeatGrid, CheckoutModal, TicketModal, RaceSimulatorModal, Admin views
│   └── src/pages/            # Home, EventDetail, Login, Register, MyBookings, AdminDashboard
└── INTERVIEW_STUDY_GUIDE.md  # Detailed trace notes and architecture Q&A
```

## Running Locally

### Prerequisites

- Node.js 18+
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` if needed:

```env
MONGO_URI=mongodb://127.0.0.1:27017/seatlock
JWT_SECRET=replace_with_a_strong_random_secret
PORT=5000
CLIENT_URL=http://localhost:5173
```

Seed the database and start the API server:

```bash
npm run seed
npm run dev
```

### 2. Frontend Setup

In a separate terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. In development, Vite proxies `/api` requests to `http://localhost:5000`.

### Seeded Accounts

The `/login` page includes quick-fill buttons for both seeded accounts:

| Role  | Email                | Password   |
| ----- | -------------------- | ---------- |
| User  | `user@seatlock.dev`  | `user123`  |
| Admin | `admin@seatlock.dev` | `admin123` |

## API Endpoints

| Method | Endpoint                   | Access       | Purpose                                              |
| ------ | -------------------------- | ------------ | ---------------------------------------------------- |
| POST   | `/api/auth/register`       | Public       | Create standard user account and issue JWT           |
| POST   | `/api/auth/login`          | Public       | Authenticate credentials and issue JWT               |
| GET    | `/api/auth/me`             | Auth         | Return current user from verified JWT                |
| GET    | `/api/events`              | Public       | Search/filter events with aggregated seat counts     |
| GET    | `/api/events/:id`          | Public       | Event metadata and ordered seat map                  |
| POST   | `/api/seats/lock`          | Auth         | Atomically lock an available/expired seat for 5 mins |
| POST   | `/api/seats/release`       | Auth         | Release a seat locked by the current user            |
| POST   | `/api/seats/simulate-race` | Auth         | Run 20 parallel lock attempts against one seat       |
| POST   | `/api/seats/reset-sim`     | Auth         | Reset a simulated `LOCKED` seat back to `AVAILABLE`  |
| POST   | `/api/bookings/confirm`    | Auth         | Idempotent booking creation from locked seats        |
| GET    | `/api/bookings/my`         | Auth         | List authenticated user's passes                     |
| POST   | `/api/bookings/:id/cancel` | Auth         | Cancel confirmed booking and release seats           |
| GET    | `/api/admin/analytics`     | Admin        | Revenue, confirmed bookings, and occupancy pipeline  |
| POST   | `/api/admin/events`        | Admin        | Create event and bulk-insert seat grid               |
| POST   | `/api/admin/checkin`       | Admin        | Validate `bookingCode` and block duplicate check-ins |
