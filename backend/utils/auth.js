import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import Admin from "../models/Admin.js";
import AdminInvite from "../models/AdminInvite.js";

const TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;
export const SESSION_COOKIE_NAME = "userspace_session";

export function hashInvitationCode(code) {
  return createHash("sha256").update(code).digest("hex");
}

let jwtSecret = "";
let dummyPasswordHash = "";

export async function initializeAuth(env = process.env) {
  const secret = env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("Set JWT_SECRET in backend/.env to a random value of at least 32 characters.");
  }

  jwtSecret = secret;
  dummyPasswordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 12);
}

export async function bootstrapAdmin(env = process.env) {
  const existingAdmin = await Admin.findOne({}).select("_id");
  if (existingAdmin) return;

  const invitationCode = env.ADMIN_INVITATION_CODE?.trim();
  if (invitationCode) {
    if (!/^[a-f\d]{64}$/i.test(invitationCode)) {
      throw new Error("ADMIN_INVITATION_CODE must be 64 hexadecimal characters generated from 32 random bytes.");
    }

    await AdminInvite.deleteMany({ source: "bootstrap" });
    await AdminInvite.create({
      tokenHash: hashInvitationCode(invitationCode),
      source: "bootstrap",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    console.log("Initial admin invitation configured.");
    return;
  }

  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env to create the first admin account.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ email, passwordHash });
  console.log("Initial admin account configured.");
}

export async function validateAdminCredentials(email, password) {
  if (!jwtSecret || !dummyPasswordHash) throw new Error("Authentication is not initialized.");
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  const admin = await Admin.findOne({ email: normalizedEmail }).select("+passwordHash");
  const passwordHash = admin?.passwordHash ?? dummyPasswordHash;
  const passwordMatches = await bcrypt.compare(String(password ?? ""), passwordHash);
  return admin && passwordMatches ? { id: admin._id, email: admin.email } : null;
}

export function createSessionToken(tokenId, admin) {
  if (!jwtSecret) throw new Error("Authentication is not initialized.");
  return jwt.sign({ sub: admin.email, adminId: String(admin.id), jti: tokenId }, jwtSecret, {
    algorithm: "HS256",
    expiresIn: TOKEN_LIFETIME_SECONDS,
  });
}

export function verifySessionToken(token) {
  if (!jwtSecret) throw new Error("Authentication is not initialized.");
  return jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: TOKEN_LIFETIME_SECONDS * 1000,
  };
}

export function readSessionCookie(req) {
  const cookieHeader = req.headers.cookie ?? "";
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === SESSION_COOKIE_NAME) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}
