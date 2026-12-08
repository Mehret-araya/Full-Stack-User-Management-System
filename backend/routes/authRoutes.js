import express from "express";
import {
  createAdminInvitation,
  getCurrentAdmin,
  login,
  logout,
  registerAdmin,
} from "../controllers/authController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
const loginAttempts = new Map();
const loginWindowMs = 15 * 60 * 1000;
const maxFailedLogins = 10;

function limitLoginAttempts(req, res, next) {
  const now = Date.now();
  const key = req.ip || "unknown";
  let attempt = loginAttempts.get(key);
  if (!attempt || attempt.expiresAt <= now) {
    attempt = { count: 0, expiresAt: now + loginWindowMs };
    loginAttempts.set(key, attempt);
  }

  if (attempt.count >= maxFailedLogins) {
    res.set("Retry-After", String(Math.ceil((attempt.expiresAt - now) / 1000)));
    return res.status(429).json({ message: "Too many sign-in attempts. Please wait and try again." });
  }

  res.on("finish", () => {
    if (res.statusCode === 401) attempt.count += 1;
    else if (res.statusCode === 200) loginAttempts.delete(key);
  });
  return next();
}

router.post("/login", limitLoginAttempts, login);
router.post("/register", registerAdmin);
router.post("/invitations", requireAuth, createAdminInvitation);
router.post("/logout", logout);
router.get("/me", requireAuth, getCurrentAdmin);

export default router;
