const mongoose = require("mongoose");

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [
        true,
        "Name is required.",
      ],
      trim: true,
      minlength: [
        2,
        "Name must contain at least 2 characters.",
      ],
      maxlength: [
        80,
        "Name is too long.",
      ],
    },

    email: {
      type: String,
      required: [
        true,
        "Email is required.",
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
        "Password is required.",
      ],
      minlength: [
        8,
        "Password must contain at least 8 characters.",
      ],
    },

    avatar: {
      type: String,
      default: "",
      trim: true,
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

module.exports =
  mongoose.model(
    "User",
    userSchema
  );