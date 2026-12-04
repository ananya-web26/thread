import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import Note from "../models/Note.js";

const router = Router();

function getUserId(req: Request, res: Response): string | null {
  if (!req.authUserId) {
    res.status(401).json({ message: "Authentication required" });
    return null;
  }
  return req.authUserId;
}

// CREATE  POST /api/notes
router.post("/", async (req, res) => {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { title, content, tags } = req.body;
    const note = await Note.create({ title, content, tags, owner: userId });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: "Could not create note. Is the title set?" });
  }
});

// READ ALL  GET /api/notes   (optional filter: ?tag=java)
router.get("/", async (req, res) => {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const filter: { owner: string; tags?: string } = { owner: userId };
    if (req.query.tag) filter.tags = String(req.query.tag);
    const notes = await Note.find(filter).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Could not fetch notes" });
  }
});

// READ ONE  GET /api/notes/:id
router.get("/:id", async (req, res) => {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const note = await Note.findOne({ _id: id, owner: userId });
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
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const { title, content, tags } = req.body;
    const note = await Note.findOneAndUpdate(
      { _id: id, owner: userId },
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

// PATCH /api/notes/:id/links
router.patch("/:id/links", async (req, res) => {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { id } = req.params;
    const links: unknown = req.body?.links;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    if (!Array.isArray(links)) {
      return res.status(400).json({ message: "Links must be an array of note ids" });
    }

    const linkIds = links.filter(
      (link): link is string =>
        typeof link === "string" && mongoose.isValidObjectId(link)
    );
    if (linkIds.length !== links.length) {
      return res.status(400).json({ message: "One or more linked note ids are invalid" });
    }

    const noteId = new mongoose.Types.ObjectId(id);
    const normalizedNoteId = noteId.toString();
    const uniqueLinkIds = [
      ...new Set(linkIds.map((linkId) => new mongoose.Types.ObjectId(linkId).toString())),
    ];
    if (uniqueLinkIds.includes(normalizedNoteId)) {
      return res.status(400).json({ message: "A note cannot link to itself" });
    }

    const note = await Note.findOne({ _id: noteId, owner: userId }).select("links");
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    const existingLinkedNotes = await Note.find({
      _id: { $in: uniqueLinkIds },
      owner: userId,
    }).select("_id");
    if (existingLinkedNotes.length !== uniqueLinkIds.length) {
      return res.status(400).json({ message: "One or more linked notes do not exist" });
    }

    const previousLinkIds = (note.links ?? []).map((link) => link.toString());
    const nextLinks = new Set(uniqueLinkIds);
    const previousLinks = new Set(previousLinkIds);
    const addedLinks = uniqueLinkIds.filter((linkId) => !previousLinks.has(linkId));
    const removedLinks = previousLinkIds.filter((linkId) => !nextLinks.has(linkId));

    await Promise.all([
      Note.updateOne(
        { _id: noteId, owner: userId },
        { $set: { links: uniqueLinkIds } }
      ).exec(),
      ...addedLinks.map((linkId) =>
        Note.updateOne(
          { _id: linkId, owner: userId },
          { $addToSet: { links: normalizedNoteId } }
        ).exec()
      ),
      ...removedLinks.map((linkId) =>
        Note.updateOne(
          { _id: linkId, owner: userId },
          { $pull: { links: normalizedNoteId } }
        ).exec()
      ),
    ]);

    const updatedNote = await Note.findOne({ _id: noteId, owner: userId });
    if (!updatedNote) {
      return res.status(404).json({ message: "Note not found" });
    }
    res.json(updatedNote);
  } catch (err) {
    console.error("Could not update note links:", err);
    res.status(500).json({ message: "Could not update note links" });
  }
});

// DELETE  DELETE /api/notes/:id
router.delete("/:id", async (req, res) => {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }
    const note = await Note.findOneAndDelete({ _id: id, owner: userId });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    await Note.updateMany(
      { owner: userId, links: new mongoose.Types.ObjectId(id) },
      { $pull: { links: new mongoose.Types.ObjectId(id) } }
    );
    res.status(204).send();
  } catch (err) {
    console.error("Could not delete note:", err);
    res.status(500).json({ message: "Could not delete note" });
  }
});

export default router;