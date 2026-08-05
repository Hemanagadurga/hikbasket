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

const brandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Brand name is required.",
      ],
      trim: true,
      unique: true,
      minlength: [
        2,
        "Brand name must contain at least 2 characters.",
      ],
      maxlength: [
        100,
        "Brand name is too long.",
      ],
    },

    slug: {
      type: String,
      required: [
        true,
        "Brand slug is required.",
      ],
      trim: true,
      unique: true,
      lowercase: true,
      maxlength: [
        120,
        "Brand slug is too long.",
      ],
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        1000,
        "Brand description is too long.",
      ],
    },

    logo: {
      type: String,
      default: "",
      trim: true,

      validate: {
        validator: isValidUrl,
        message:
          "Brand logo must be a valid URL.",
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
  "Brand",
  brandSchema
);