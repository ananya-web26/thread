import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import notesRouter from "./routes/notes.js";
import Note from "./models/Note.js";
import User from "./models/User.js";
import { requireAuth } from "./middleware/requireAuth.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Middleware: runs on every request, before the routes
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Routes
app.get("/", (_req, res) => {
  res.send("Thread server is running");
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/notes", requireAuth, notesRouter);

// Error handler must come after the routes
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to server/.env");
    process.exit(1);
  }
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    console.error("JWT_SECRET must be set to a secret of at least 32 bytes");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    await Promise.all([User.init(), Note.init()]);
    console.log("MongoDB connected");

    // Start listening only after the database is connected
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to MongoDB:", err);
    process.exit(1);
  }
}

start();