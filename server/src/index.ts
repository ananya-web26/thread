import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import notesRouter from "./routes/notes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Middleware: runs on every request, before the routes
app.use(cors());
app.use(express.json());

// Routes
app.get("/", (_req, res) => {
  res.send("Thread server is running");
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/notes", notesRouter);

// Error handler must come after the routes
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to server/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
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