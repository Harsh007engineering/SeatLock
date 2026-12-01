import express from "express";
import { getMe, login, register } from "../controllers/authController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Public route for creating a new standard attendee account
router.post("/register", register);

// Public route for exchanging email + password for a signed JWT
router.post("/login", login);

// Protected route so the client can restore user session state on page reload
router.get("/me", auth, getMe);

export default router;
