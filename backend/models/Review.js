const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [
        true,
        "Product is required.",
      ],
      index: true,
    },

    name: {
      type: String,
      required: [
        true,
        "Reviewer name is required.",
      ],
      trim: true,
      minlength: [
        2,
        "Reviewer name must contain at least 2 characters.",
      ],
      maxlength: [
        40,
        "Reviewer name is too long.",
      ],
    },

    rating: {
      type: Number,
      required: [
        true,
        "Rating is required.",
      ],
      min: [
        1,
        "Rating must be at least 1.",
      ],
      max: [
        5,
        "Rating cannot be greater than 5.",
      ],
    },

    comment: {
      type: String,
      required: [
        true,
        "Review comment is required.",
      ],
      trim: true,
      minlength: [
        5,
        "Review must contain at least 5 characters.",
      ],
      maxlength: [
        500,
        "Review cannot exceed 500 characters.",
      ],
    },

    helpful: {
      type: Number,
      default: 0,
      min: [
        0,
        "Helpful count cannot be negative.",
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "Review",
    reviewSchema
  );