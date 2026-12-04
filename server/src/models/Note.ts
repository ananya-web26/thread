import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    tags: { type: [String], default: [] },
    links: [{ type: Schema.Types.ObjectId, ref: "Note" }],
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      select: false,
    },
  },
  { timestamps: true }
);

noteSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("Note", noteSchema);