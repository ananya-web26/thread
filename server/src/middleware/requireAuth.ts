import type { RequestHandler } from "express";
import User from "../models/User.js";
import {
  clearSessionCookie,
  getSessionPayload,
  SESSION_COOKIE_NAME,
} from "../auth/session.js";

declare global {
  namespace Express {
    interface Request {
      authUserId?: string;
    }
  }
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof token !== "string") {
    return res.status(401).json({ message: "Authentication required" });
  }

  const session = getSessionPayload(token);
  if (!session) {
    clearSessionCookie(res);
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  try {
    const user = await User.findById(session.userId).select("sessionVersion");
    if (!user || user.sessionVersion !== session.version) {
      clearSessionCookie(res);
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }

    req.authUserId = user._id.toString();
    return next();
  } catch (error) {
    return next(error);
  }
};
