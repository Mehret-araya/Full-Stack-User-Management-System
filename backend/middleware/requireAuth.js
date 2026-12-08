import AdminSession from "../models/AdminSession.js";
import { readSessionCookie, verifySessionToken } from "../utils/auth.js";

export default async function requireAuth(req, res, next) {
  const token = readSessionCookie(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = verifySessionToken(token);
    if (!payload.sub || !payload.adminId || !payload.jti) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const activeSession = await AdminSession.exists({
      tokenId: payload.jti,
      expiresAt: { $gt: new Date() },
    });
    if (!activeSession) {
      return res.status(401).json({ message: "Authentication required." });
    }

    req.admin = { id: payload.adminId, email: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ message: "Authentication required." });
  }
}
