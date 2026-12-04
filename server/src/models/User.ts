import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    ownsLegacyNotes: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.index(
  { ownsLegacyNotes: 1 },
  {
    unique: true,
    partialFilterExpression: { ownsLegacyNotes: true },
  }
);

export default mongoose.model("User", userSchema);
