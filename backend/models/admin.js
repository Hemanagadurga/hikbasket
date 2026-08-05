const mongoose = require("mongoose");

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Admin name is required.",
      ],
      trim: true,
      minlength: [
        2,
        "Admin name must contain at least 2 characters.",
      ],
      maxlength: [
        80,
        "Admin name is too long.",
      ],
    },

    email: {
      type: String,
      required: [
        true,
        "Admin email is required.",
      ],
      unique: true,
      lowercase: true,
      trim: true,

      validate: {
        validator: (value) =>
          emailRegex.test(value),
        message:
          "Please enter a valid email address.",
      },
    },

    password: {
      type: String,
      required: [
        true,
        "Admin password is required.",
      ],
      minlength: [
        8,
        "Password must contain at least 8 characters.",
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "Admin",
    adminSchema
  );