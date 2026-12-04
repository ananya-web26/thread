import { Router } from "express";
import mongoose from "mongoose";
import Note from "../models/Note.js";

const router = Router();

// CREATE  POST /api/notes
router.post("/", async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const note = await Note.create({ title, content, tags });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: "Could not create note. Is the title set?" });
  }
});

// READ ALL  GET /api/notes   (optional filter: ?tag=java)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.tag ? { tags: String(req.query.tag) } : {};
    const notes = await Note.find(filter).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch notes" });
  }
});

// READ ONE  GET /api/notes/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch note" });
  }
});

// UPDATE  PATCH /api/notes/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const { title, content, tags } = req.body;
    const note = await Note.findByIdAndUpdate(
      id,
      { title, content, tags },
      { new: true, runValidators: true } // return the updated note, obey schema rules
    );
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json(note);
  } catch (err) {
    res.status(400).json({ message: "Could not update note" });
  }
});

// DELETE  DELETE /api/notes/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const note = await Note.findByIdAndDelete(id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: "Could not delete note" });
  }
});

export default router;