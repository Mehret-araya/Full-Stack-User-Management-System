import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import AdminSession from "../models/AdminSession.js";
import Admin from "../models/Admin.js";
import AdminInvite from "../models/AdminInvite.js";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashInvitationCode,
  readSessionCookie,
  SESSION_COOKIE_NAME,
  validateAdminCredentials,
  verifySessionToken,
} from "../utils/auth.js";

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof password !== "string" || password.length > 256) {
    return res.status(401).json({ message: "The email or password is incorrect." });
  }

  try {
    const admin = await validateAdminCredentials(email, password);
    if (!admin) return res.status(401).json({ message: "The email or password is incorrect." });

    const tokenId = randomUUID();
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const token = createSessionToken(tokenId, admin);
    await AdminSession.create({ tokenId, adminId: admin.id, expiresAt });
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res.status(200).json({ admin: { email: admin.email } });
  } catch {
    return res.status(503).json({ message: "Unable to start a session. Please try again." });
  }
}

export function getCurrentAdmin(req, res) {
  return res.status(200).json({ admin: req.admin });
}

export async function createAdminInvitation(req, res) {
  try {
    const invitationCode = randomBytes(32).toString("base64url");
    const tokenHash = hashInvitationCode(invitationCode);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await AdminInvite.create({ tokenHash, createdBy: req.admin.id, expiresAt });
    return res.status(201).json({ invitationCode, expiresAt });
  } catch {
    return res.status(503).json({ message: "Unable to create an invitation. Please try again." });
  }
}

export async function registerAdmin(req, res) {
  const { name, email, password, confirmPassword, invitationCode } = req.body ?? {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (normalizedName.length < 2 || normalizedName.length > 80) {
    return res.status(400).json({ message: "Full name must be between 2 and 80 characters." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (typeof password !== "string" || password.length < 12 || password.length > 128
    || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)
    || !/[^A-Za-z0-9]/.test(password)) {
    return res.status(400).json({
      message: "Password must be at least 12 characters and include uppercase, lowercase, a number, and a symbol.",
    });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match." });
  }
  if (typeof invitationCode !== "string" || invitationCode.trim().length < 32 || invitationCode.trim().length > 128) {
    return res.status(403).json({
      message: "Enter a valid invitation code. If an administrator already exists, ask them to issue an invitation from the Workspace menu.",
    });
  }

  try {
    const tokenHash = hashInvitationCode(invitationCode.trim());
    const invitationQuery = { tokenHash, expiresAt: { $gt: new Date() } };
    const invitationExists = await AdminInvite.exists(invitationQuery);
    if (!invitationExists) {
      return res.status(403).json({
        message: "This invitation is invalid, expired, or already used. Ask a signed-in administrator to issue a fresh invitation.",
      });
    }

    if (await Admin.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const invitation = await AdminInvite.findOneAndDelete(invitationQuery);
    if (!invitation) {
      return res.status(403).json({
        message: "This invitation is invalid, expired, or already used. Ask a signed-in administrator to issue a fresh invitation.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({ name: normalizedName, email: normalizedEmail, passwordHash });
    return res.status(201).json({ message: "Account created. You can now sign in." });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    return res.status(503).json({ message: "Unable to create the account. Please try again." });
  }
}

export async function logout(req, res) {
  const token = readSessionCookie(req);
  if (token) {
    try {
      const payload = verifySessionToken(token);
      if (payload.jti) await AdminSession.deleteOne({ tokenId: payload.jti });
    } catch {
      // The cookie is cleared even if the token has expired or is malformed.
    }
  }

  const clearOptions = getSessionCookieOptions();
  delete clearOptions.maxAge;
  res.clearCookie(SESSION_COOKIE_NAME, clearOptions);
  return res.status(204).end();
}
