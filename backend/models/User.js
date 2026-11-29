import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // username + password signup
    username: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    passwordHash: { type: String, select: false },

    // Google signup
    googleId: { type: String, unique: true, sparse: true },
    email: { type: String, lowercase: true, trim: true },

    name: { type: String, required: true, trim: true },
    picture: { type: String, default: "" },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);