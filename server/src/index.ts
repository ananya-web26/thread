import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import notesRouter from "./routes/notes.js";

const app = express();

app.use(express.json());
app.use("/api/notes", notesRouter);

app.get("/", (req, res) => {
  res.send("Thread server is running");
});

app.listen(5001, () => {
  console.log("Server running on port 5001");
});

mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));