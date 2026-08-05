const mongoose = require("mongoose");

const isValidUrl = (value) => {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
};

const guideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [
        true,
        "Guide title is required.",
      ],
      trim: true,
      minlength: [
        3,
        "Guide title must contain at least 3 characters.",
      ],
      maxlength: [
        180,
        "Guide title is too long.",
      ],
    },

    slug: {
      type: String,
      required: [
        true,
        "Guide slug is required.",
      ],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [
        200,
        "Guide slug is too long.",
      ],
    },

    category: {
      type: String,
      required: [
        true,
        "Guide category is required.",
      ],
      trim: true,
      maxlength: [
        100,
        "Guide category is too long.",
      ],
    },

    summary: {
      type: String,
      required: [
        true,
        "Guide summary is required.",
      ],
      trim: true,
      minlength: [
        10,
        "Guide summary must contain at least 10 characters.",
      ],
      maxlength: [
        1000,
        "Guide summary is too long.",
      ],
    },

    content: {
      type: String,
      required: [
        true,
        "Guide content is required.",
      ],
      trim: true,
      minlength: [
        20,
        "Guide content must contain at least 20 characters.",
      ],
      maxlength: [
        30000,
        "Guide content is too long.",
      ],
    },

    image: {
      type: String,
      required: [
        true,
        "Guide image is required.",
      ],
      trim: true,

      validate: {
        validator: isValidUrl,
        message:
          "Guide image must be a valid URL.",
      },
    },

    readTime: {
      type: String,
      default: "5 min read",
      trim: true,
      maxlength: [
        50,
        "Read time is too long.",
      ],
    },

    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "Guide",
    guideSchema
  );