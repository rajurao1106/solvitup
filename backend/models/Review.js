import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    // one review per user (re-submitting updates it)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },

    // snapshot of the user's info at the time of the review
    name: { type: String, required: true },
    email: { type: String, default: "" },
    picture: { type: String, default: "" },

    service: { type: String, required: true },
    product: {
      type: new mongoose.Schema(
        {
          key: String,
          name: String,
          link: String,
        },
        { _id: false }
      ),
      default: null,
    },

    // 1-5 stars (not "required" in the schema so older reviews without a rating still load)
    rating: { type: Number, min: 1, max: 5 },

    message: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: ["approved", "pending"], default: "approved", index: true },
  },
  { timestamps: true }
);

reviewSchema.index({ status: 1, createdAt: -1 });

export const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);