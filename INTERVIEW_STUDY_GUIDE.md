# SeatLock — Interview Study Guide

A complete, codebase-accurate reference covering every file, exact line-by-line execution traces, and placement interview Q&A for the **SeatLock** MERN booking engine.

---

## 1. File-by-File Map (1-Line Summaries)

### Backend (`/server`)
- `server/.env.example`: Sample environment variables (`MONGO_URI`, `JWT_SECRET`, `PORT`, `CLIENT_URL`) for local or deployed setup.
- `server/package.json`: Backend manifest with only the 6 required dependencies (`express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`).
- `server/server.js`: Configures CORS, JSON parsing, mounts all `/api/*` routes, starts Express, and runs a 60s `setInterval` cleanup for expired seat locks.
- `server/seed.js`: Standalone script (`npm run seed`) that resets collections and seeds 2 demo accounts, 3 events, 120 seats, and sample bookings.
- `server/config/db.js`: Establishes the shared Mongoose connection to MongoDB via `connectDB`.
- `server/models/User.js`: Mongoose schema for `User` (`name`, unique `email`, `passwordHash`, `role`, `createdAt`).
- `server/models/Event.js`: Mongoose schema for `Event` metadata (`title`, `description`, `category`, `venue`, `date`, `imageUrl`, `rows`, `cols`, `createdBy`).
- `server/models/Seat.js`: Separate `Seat` collection schema with compound unique index `{ eventId: 1, seatLabel: 1 }` and lock fields (`status`, `lockedBy`, `lockExpiresAt`).
- `server/models/Booking.js`: `Booking` schema with unique `bookingCode`, unique `idempotencyKey` index, `seatIds`, server-computed `totalAmount`, and `checkedIn` flag.
- `server/middleware/auth.js`: Express middleware verifying `Authorization: Bearer <token>` and attaching `req.user`.
- `server/middleware/adminOnly.js`: RBAC middleware returning HTTP `403` unless `req.user.role === "admin"`.
- `server/controllers/authController.js`: Implements `register`, `login`, and `getMe` with `bcryptjs` hashing and 7-day JWT signing.
- `server/controllers/eventController.js`: Implements `getEvents` (search/category + aggregated available counts) and `getEventById` (lazy stale-lock cleanup + seat grid).
- `server/controllers/seatController.js`: Implements atomic `lockSeat`, `releaseSeat`, 20-request `simulateRace`, and `resetSimulatedSeat`.
- `server/controllers/bookingController.js`: Implements idempotent `confirmBooking`, `getMyBookings`, and `cancelBooking`.
- `server/controllers/adminController.js`: Implements `getAnalytics` (MongoDB Aggregation Pipelines), `createEvent` (bulk `Seat.insertMany`), and `checkInTicket`.
- `server/routes/authRoutes.js`: Maps `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`.
- `server/routes/eventRoutes.js`: Maps public `/api/events` and `/api/events/:id` routes.
- `server/routes/seatRoutes.js`: Maps protected `/api/seats/lock`, `/release`, `/simulate-race`, and `/reset-sim` routes.
- `server/routes/bookingRoutes.js`: Maps protected `/api/bookings/confirm`, `/my`, and `/:id/cancel` routes.
- `server/routes/adminRoutes.js`: Maps `auth` + `adminOnly` protected `/api/admin/analytics`, `/events`, and `/checkin` routes.

### Frontend (`/client`)
- `client/package.json`: Frontend manifest with React, Vite, Tailwind CSS, Framer Motion, React Router, Axios, Lucide icons, and `qrcode.react`.
- `client/index.html`: HTML shell setting `<meta name="color-scheme" content="light dark">`, FOUC-prevention script, and Google Fonts (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`).
- `client/vite.config.js`: Vite config proxying `/api` requests to `http://localhost:5000`.
- `client/tailwind.config.js`: Tailwind CSS `darkMode: "class"` configuration, font families, and editorial shadows.
- `client/postcss.config.js`: Minimal PostCSS config loading only `tailwindcss`.
- `client/src/index.css`: Tailwind base imports, dual-theme CSS variables, `.bg-dot-grid` texture, native `<dialog>` scroll-containment rules, and `:user-invalid` form states.
- `client/src/main.jsx`: React 18 root mount rendering `<App />` inside `StrictMode`.
- `client/src/App.jsx`: Top-level router, `ThemeProvider`, `MotionConfig`, `AuthProvider`, `ProtectedRoute` guard, `<Navbar />`, and `<ToastList />`.
- `client/src/api/axios.js`: Axios instance with `/api` base URL and interceptor attaching the `seatlock_token` Bearer header.
- `client/src/utils/toast.js`: Lightweight `CustomEvent` dispatcher (`showToast`) for notifications.
- `client/src/context/AuthContext.jsx`: Auth Context managing `user`, `loading`, `login`, `register`, `logout`, and `/auth/me` session hydration.
- `client/src/context/ThemeContext.jsx`: Theme Context syncing `localStorage` (`seatlock_theme`), `<html class="dark">`, and `<meta name="color-scheme">`.
- `client/src/components/Logo.jsx`: Bespoke SVG brand mark (obsidian-cobalt glass tile, interlocking S-lock ribbons, emerald lock core).
- `client/src/components/Navbar.jsx`: Sticky frosted navigation bar with animated Sun/Moon theme toggle, role-aware links, and auth actions.
- `client/src/components/ToastList.jsx`: Bottom-right live region rendering animated dismissible toast alerts from `seatlock:toast` events.
- `client/src/components/ModalDialog.jsx`: Reusable native `<dialog>` wrapper using `showModal()`, `closedby="any"` + pointer light-dismiss fallback, and `Esc` close sync.
- `client/src/components/HeroEnginePreview.jsx`: Interactive hero seat-telemetry widget previewing atomic `findOneAndUpdate()` locks.
- `client/src/components/HomeToolbar.jsx`: Glassmorphic search, sorting, and shared-layout `layoutId="activeCategory"` filter bar.
- `client/src/components/HomePillars.jsx`: Three-column architecture strip summarizing atomic locks, idempotency, and stress testing.
- `client/src/components/EventCard.jsx`: Event summary card displaying 16:9 zoom image, frosted category/scarcity/price pills, and live availability meter.
- `client/src/components/SeatGrid.jsx`: Theater-style seat map with curved stage arc, left/right row labels, VIP/Regular divider, and sculpted seat backrests.
- `client/src/components/SelectionSidebar.jsx`: Sticky glassmorphic checkout summary displaying locked seats, 5-minute countdown bar, and total due.
- `client/src/components/CheckoutModal.jsx`: Checkout dialog generating a session UUID `idempotencyKey` with single-pay and parallel duplicate-request test actions.
- `client/src/components/TicketModal.jsx`: Boarding pass dialog rendering booking metadata and a scannable `QRCodeSVG` of `bookingCode`.
- `client/src/components/RaceSimulatorModal.jsx`: Concurrency observability console running 20 parallel lock requests and rendering 1 winner vs 19 conflicts.
- `client/src/components/AdminAnalytics.jsx`: Displays KPI summary cards with top accent highlights and event revenue/occupancy breakdown table.
- `client/src/components/AdminCreateEvent.jsx`: Organizer form to publish a new event and auto-generate its seat grid.
- `client/src/components/AdminCheckIn.jsx`: Gate ticket verifier form validating `bookingCode` and surfacing duplicate-scan warnings.
- `client/src/pages/HomePage.jsx`: Event discovery page with asymmetric editorial hero, telemetry card, search/filter/sort toolbar, and event grid.
- `client/src/pages/EventDetailPage.jsx`: Interactive seat booking page coordinating seat locking/releasing, countdown timer, checkout, and race simulator modals.
- `client/src/pages/LoginPage.jsx`: Accessible sign-in form with password visibility toggle and 1-click "Demo User" / "Demo Admin" pills.
- `client/src/pages/RegisterPage.jsx`: Accessible account registration form with HTML5 constraint validation and `:user-invalid` feedback.
- `client/src/pages/MyBookingsPage.jsx`: User pass history page with perforated digital event passes, QR modal trigger, and cancellation action.
- `client/src/pages/AdminDashboardPage.jsx`: Protected admin console combining `AdminAnalytics`, `AdminCreateEvent`, and `AdminCheckIn`.

---

## 2. Exact Line-by-Line Code Traces

### A. Login & JWT Authentication Flow
1. **UI Trigger** — `client/src/pages/LoginPage.jsx` (`handleSubmit`, lines 14–26):
   - User submits email + password (or clicks "Fill Demo User" / "Fill Admin" on lines 40–59).
   - Calls `await login(email, password)` from `useAuth()`.
2. **Auth Context & API Call** — `client/src/context/AuthContext.jsx` (`login`, lines 29–34):
   - Sends `api.post("/auth/login", { email, password })`.
   - Persists returned JWT in `localStorage.setItem("seatlock_token", res.data.token)` and updates `user` state.
3. **Backend Route & Controller** — `server/routes/authRoutes.js` (line 10) -> `server/controllers/authController.js` (`login`, lines 46–71):
   - Lines 48–51: Validates `email` and `password` are present (`400` if missing).
   - Line 53: Queries `User.findOne({ email: email.trim().toLowerCase() })` (`401` if absent).
   - Line 58: Compares plaintext password against `user.passwordHash` with `bcrypt.compare` (`401` on mismatch).
   - Line 63 / `signToken` (lines 6–11): Calls `jwt.sign({ id, role, name, email }, process.env.JWT_SECRET, { expiresIn: "7d" })`.
4. **Subsequent Protected Requests** — `client/src/api/axios.js` (lines 7–13) -> `server/middleware/auth.js` (`auth`, lines 4–24):
   - Axios interceptor injects `Authorization: Bearer <token>`.
   - `auth` middleware extracts the token (lines 11), runs `jwt.verify(token, process.env.JWT_SECRET)` (line 14), and attaches `req.user` (`id`, `role`, `name`, `email`) before calling `next()`.

### B. Atomic Seat Lock Flow (Zero-Redis Concurrency Control)
1. **Seat Click** — `client/src/pages/EventDetailPage.jsx` (`handleSeatClick`, lines 55–79):
   - Checks `if (!user)` and redirects to `/login` if unauthenticated.
   - Calls `api.post("/seats/lock", { seatId: seat._id })` when clicking an `AVAILABLE` seat (or `"/seats/release"` when clicking a seat `MINE`).
2. **Route & Middleware** — `server/routes/seatRoutes.js` (line 13):
   - `router.post("/lock", auth, lockSeat)` ensures only authenticated users can acquire locks.
3. **Single-Query Atomic Lock** — `server/controllers/seatController.js` (`lockSeat`, lines 7–44):
   - Lines 14–15: Captures `now = new Date()` and computes `lockExpiresAt = new Date(Date.now() + 5 * 60 * 1000)`.
   - Lines 18–34: Executes a single atomic `Seat.findOneAndUpdate(...)` matching:
     ```js
     { _id: seatId, $or: [{ status: "AVAILABLE" }, { status: "LOCKED", lockExpiresAt: { $lt: now } }] }
     ```
     and setting `status: "LOCKED"`, `lockedBy: req.user.id`, `lockExpiresAt`.
   - Lines 36–38: Because MongoDB acquires a document-level write lock on that single `findOneAndUpdate`, if another user already locked or booked the seat, `seat` is `null` and the controller returns HTTP `409 Conflict`.
4. **Background & Lazy Cleanup**:
   - `server/server.js` (lines 45–56): Every 60s `setInterval` runs `Seat.updateMany({ status: "LOCKED", lockExpiresAt: { $lt: new Date() } }, ...)` to restore abandoned seats.
   - `server/controllers/eventController.js` (`getEventById`, lines 73–76): Also lazily resets expired locks on read so seat maps stay immediately accurate.

### C. Idempotent Checkout Flow
1. **Session Key & Duplicate Test** — `client/src/components/CheckoutModal.jsx` (lines 11–57):
   - Lines 12–16: Generates `crypto.randomUUID()` into `idempotencyKey` every time the modal opens.
   - `handleConfirm` (lines 22–36) sends one `POST /api/bookings/confirm` with `{ eventId, seatIds, idempotencyKey }`.
   - `handleDuplicateTest` (lines 39–62) fires two identical `api.post("/bookings/confirm", payload)` calls in parallel via `Promise.all(...)` and displays both responses side by side.
2. **Idempotency & Price Integrity** — `server/controllers/bookingController.js` (`confirmBooking`, lines 9–107):
   - Lines 20–23: Fast-path `Booking.findOne({ idempotencyKey })`. If already created, immediately returns HTTP `200` with `{ booking: existingBooking, idempotentReplay: true }`.
   - Lines 26–51: Loads `Seat` docs from MongoDB and verifies every seat is still `LOCKED` by `req.user.id` with `lockExpiresAt > now` (re-checking `idempotencyKey` if a parallel duplicate request already consumed the lock).
   - Lines 54–55: Recalculates `totalAmount = seats.reduce((sum, s) => sum + s.price, 0)` strictly from DB documents (never trusting frontend prices).
   - Lines 58–78: Atomically updates seats via `Seat.updateMany({ _id: { $in: seatIds }, status: "LOCKED", lockedBy: req.user.id, lockExpiresAt: { $gt: now } }, { $set: { status: "BOOKED", lockedBy: null, lockExpiresAt: null } })`.
   - Lines 81–103: Inserts `Booking` with unique `idempotencyKey` index (`Booking.js` line 55); catches Mongo duplicate key error `11000` (line 96) to safely return `200 { idempotentReplay: true }` even under simultaneous millisecond-level insert races.

### D. Live Race-Condition Simulator Flow
1. **Trigger** — `client/src/components/RaceSimulatorModal.jsx` (`handleRunTest`, lines 21–39):
   - User picks an `AVAILABLE` seat and clicks "Run Stress Test", calling `api.post("/seats/simulate-race", { seatId: selectedSeatId })`.
2. **20-Way Parallel Contention** — `server/controllers/seatController.js` (`simulateRace`, lines 82–177):
   - Lines 90–103: Verifies the target seat exists and is `AVAILABLE` (or has an expired lock); returns `409` otherwise.
   - Lines 110–114: Generates 20 synthetic contenders (`SimUser-01` through `SimUser-20`) with unique `mongoose.Types.ObjectId()`s.
   - Lines 116–158: Fires 20 parallel `Seat.findOneAndUpdate(...)` operations simultaneously inside `Promise.all(...)`, measuring each request's `latencyMs` and recording `200 LOCK_ACQUIRED` vs `409 BLOCKED_CONFLICT`.
   - Lines 160–173: Aggregates `succeeded` (`1`), `blockedConflict` (`19`), `winningUser`, `durationMs`, and `logs` for the live UI panel.
3. **Demo Reset** — `resetSimulatedSeat` (lines 180–202):
   - Only resets `LOCKED` seats back to `AVAILABLE` (refusing to reset `BOOKED` inventory).

### E. Admin Revenue & Occupancy Aggregation Flow
1. **Protected Console Load** — `client/src/pages/AdminDashboardPage.jsx` (`loadAnalytics`, lines 12–23) -> `server/routes/adminRoutes.js` (line 11):
   - Route chains `auth` then `adminOnly` (`server/middleware/adminOnly.js` lines 2–7) before invoking `getAnalytics`.
2. **MongoDB Aggregation Pipelines** — `server/controllers/adminController.js` (`getAnalytics`, lines 6–83):
   - Lines 9–18: `Booking.aggregate` filters `$match: { status: "CONFIRMED" }` and `$group`s by `$eventId` to sum `confirmedBookings` and `revenue`.
   - Lines 21–31: `Seat.aggregate` groups by `$eventId` to count `totalSeats` and `bookedSeats` (`$cond: [{ $eq: ["$status", "BOOKED"] }, 1, 0]`).
   - Lines 33–79: Merges both aggregations with `Event.find()` in O(N) using `Map` lookups to return global `summary` (`totalRevenue`, `totalConfirmedBookings`, `overallOccupancyPct`) and the `perEvent` breakdown rendered by `AdminAnalytics.jsx`.

---

## 3. Top 10 Placement Interview Questions & Crisp Answers

1. **Why did you store `Seat` in its own collection instead of embedding a `seats` array inside `Event`?**
   - Locking an embedded subdocument still writes to the parent `Event` document, creating write contention across all users booking *different* seats for the same event. With a separate `Seat` collection, MongoDB locks only the single seat document during `findOneAndUpdate`, allowing independent seats to be locked in parallel with zero contention and clean `{ eventId: 1, seatLabel: 1 }` indexing.

2. **How do you prevent two users from locking the same seat at the exact same millisecond without Redis?**
   - We avoid the classic "read-then-write" race (`findById` followed by `save`) and instead use a single atomic `Seat.findOneAndUpdate()` whose filter checks `{ _id: seatId, $or: [{ status: "AVAILABLE" }, { status: "LOCKED", lockExpiresAt: { $lt: now } }] }`. WiredTiger executes that check-and-set atomically at the document level—only one thread matches and transitions `status` to `"LOCKED"`, while the other 19 receive `null` and HTTP `409 Conflict`.

3. **What happens if a user locks a seat and closes their browser tab without paying?**
   - Every lock has a 5-minute TTL (`lockExpiresAt`). Even before the 60-second `setInterval` cleanup in `server.js` resets the row, both `lockSeat` and `getEvents` treat `status: "LOCKED"` with `lockExpiresAt < now` as reclaimable, and `getEventById` lazily resets expired locks on read so inventory is never permanently stranded.

4. **Why is `idempotencyKey` necessary if you already lock seats before checkout?**
   - Seat locks prevent *two different users* from booking the same seat, whereas idempotency protects *the same user* from double-charging or duplicate bookings caused by double-clicks, mobile network retries, or load-balancer timeouts. By persisting a client-generated UUID with a unique MongoDB index on `{ idempotencyKey: 1 }` and checking it first in `confirmBooking`, duplicate requests safely replay the original ticket with HTTP `200` and `idempotentReplay: true`.

5. **How do you handle two duplicate `POST /api/bookings/confirm` requests arriving in the exact same millisecond?**
   - Request A and Request B might both pass the initial `Booking.findOne({ idempotencyKey })` check before either commits. Request A wins `Seat.updateMany` (`modifiedCount === seatIds.length`) and inserts the `Booking`. When Request B sees `modifiedCount !== seatIds.length` (or hits Mongo error `11000` on the unique `idempotencyKey` index), it re-queries `Booking.findOne({ idempotencyKey })` and returns HTTP `200` with `{ idempotentReplay: true }` instead of failing spuriously.

6. **Why does `confirmBooking` recalculate `totalAmount` on the server instead of accepting `total` from the frontend?**
   - Any client payload in DevTools or `curl` can be tampered with (e.g., sending `totalAmount: 1`). Recalculating `seats.reduce((sum, s) => sum + s.price, 0)` from the authoritative MongoDB `Seat` documents guarantees price integrity.

7. **How does RBAC work in SeatLock, and why are `auth` and `adminOnly` separate middlewares?**
   - `auth.js` handles *authentication* (verifies the JWT signature and populates `req.user`), while `adminOnly.js` handles *authorization* (checks `req.user.role === "admin"`, returning `403 Forbidden` otherwise). Separating them follows single-responsibility and lets standard user routes use `[auth]` while admin routes compose `[auth, adminOnly]`.

8. **Why do you use MongoDB Aggregation Pipelines in `getAnalytics` and `getEvents` instead of fetching all bookings and seats into Node.js memory?**
   - Pushing `$match`, `$group`, `$sum`, and `$cond` into MongoDB avoids loading thousands of seat and booking documents over the network into Node.js, reducing memory usage and avoiding N+1 query loops across events.

9. **How does `checkInTicket` prevent two gate scanners from admitting the same QR code simultaneously?**
   - After validating that the ticket exists and is `CONFIRMED`, `checkInTicket` performs an atomic `Booking.findOneAndUpdate({ _id: existing._id, status: "CONFIRMED", checkedIn: false }, { $set: { checkedIn: true } })`. Only the first scanner flips `checkedIn` to `true`; the second scanner gets `null` and HTTP `409 Conflict`.

10. **What would you change if SeatLock needed to scale horizontally across multiple Node.js instances and 100k+ concurrent users?**
    - First, move the 60-second `setInterval` cleanup out of each Node process into a single scheduled worker or MongoDB TTL/partial-index strategy so multiple instances don't run redundant sweeps. Second, wrap multi-seat `Booking.create` + `Seat.updateMany` in a MongoDB multi-document transaction (on a replica set) for strict all-or-nothing rollback, and optionally add WebSockets or SSE to push real-time seat-map updates without refreshing.
