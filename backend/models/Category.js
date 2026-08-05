const mongoose = require("mongoose");

const isValidUrl = (value) => {
  if (!value) {
    return true;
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

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Category name is required.",
      ],
      trim: true,
      unique: true,
      minlength: [
        2,
        "Category name must contain at least 2 characters.",
      ],
      maxlength: [
        100,
        "Category name is too long.",
      ],
    },

    slug: {
      type: String,
      required: [
        true,
        "Category slug is required.",
      ],
      trim: true,
      unique: true,
      lowercase: true,
      maxlength: [
        120,
        "Category slug is too long.",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        1000,
        "Category description is too long.",
      ],
    },

    image: {
      type: String,
      default: "",
      trim: true,

      validate: {
        validator: isValidUrl,
        message:
          "Category image must be a valid URL.",
      },
    },

    featured: {
      type: Boolean,
      default: false,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Category",
  categorySchema
);