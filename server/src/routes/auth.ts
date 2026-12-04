import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import Note from "../models/Note.js";
import User from "../models/User.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { clearSessionCookie, setSessionCookie } from "../auth/session.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordByteLimit = 72;

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please wait and try again." },
});

function isDuplicateKeyFor(error: unknown, field: string): boolean {
  if (typeof error !== "object" || error === null || !("keyPattern" in error)) {
    return false;
  }
  const keyPattern: unknown = error.keyPattern;
  return (
    typeof keyPattern === "object" &&
    keyPattern !== null &&
    field in keyPattern
  );
}

async function createUser(email: string, passwordHash: string) {
  const shouldOwnLegacyNotes = (await User.countDocuments()) === 0;
  const userFields = { email, passwordHash };

  try {
    return await User.create({
      ...userFields,
      ownsLegacyNotes: shouldOwnLegacyNotes,
    });
  } catch (error) {
    if (shouldOwnLegacyNotes && isDuplicateKeyFor(error, "ownsLegacyNotes")) {
      return User.create({ ...userFields, ownsLegacyNotes: false });
    }
    throw error;
  }
}

async function assignLegacyNotes(userId: mongoose.Types.ObjectId): Promise<void> {
  await Note.updateMany(
    { owner: { $exists: false } },
    { $set: { owner: userId } }
  );
}

router.post("/register", authRateLimit, async (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!emailPattern.test(email) || email.length > 254) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > passwordByteLimit
  ) {
    return res.status(400).json({
      message: "Password must be at least 8 characters and no more than 72 bytes.",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser(email, passwordHash);
    if (user.ownsLegacyNotes) {
      await assignLegacyNotes(user._id);
    }
    setSessionCookie(res, user._id.toString(), user.sessionVersion);
    res.status(201).json({
      user: { id: user._id.toString(), email: user.email },
    });
  } catch (error) {
    if (isDuplicateKeyFor(error, "email")) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Could not register account:", error);
    res.status(500).json({ message: "Could not create your account. Please try again." });
  }
});

router.post("/login", authRateLimit, async (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordMatches =
      user && (await bcrypt.compare(password, user.passwordHash));
    if (!user || !passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    if (user.ownsLegacyNotes) {
      await assignLegacyNotes(user._id);
    }
    setSessionCookie(res, user._id.toString(), user.sessionVersion);
    res.json({ user: { id: user._id.toString(), email: user.email } });
  } catch (error) {
    console.error("Could not sign in:", error);
    res.status(500).json({ message: "Could not sign in. Please try again." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  if (!req.authUserId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const user = await User.findById(req.authUserId);
    if (!user) {
      clearSessionCookie(res);
      return res.status(401).json({ message: "Authentication required" });
    }
    res.json({ user: { id: user._id.toString(), email: user.email } });
  } catch (error) {
    console.error("Could not load session:", error);
    res.status(500).json({ message: "Could not load your account." });
  }
});

router.post("/logout", requireAuth, async (req, res) => {
  if (!req.authUserId) {
    return res.status(401).json({ message: "Authentication required" });
  }

  await User.updateOne(
    { _id: req.authUserId },
    { $inc: { sessionVersion: 1 } }
  );
  clearSessionCookie(res);
  res.status(204).send();
});

export default router;
