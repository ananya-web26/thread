import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    tags: { type: [String], default: [] },
    links: [{ type: Schema.Types.ObjectId, ref: "Note" }],
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);