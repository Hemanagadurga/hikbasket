const mongoose = require("mongoose");

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [
        true,
        "Deal title is required.",
      ],
      trim: true,
      minlength: [
        2,
        "Deal title must contain at least 2 characters.",
      ],
      maxlength: [
        150,
        "Deal title is too long.",
      ],
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [
        true,
        "Product is required.",
      ],
    },

    discountType: {
      type: String,
      enum: {
        values: [
          "percentage",
          "fixed",
        ],
        message:
          "Discount type must be percentage or fixed.",
      },
      default: "percentage",
    },

    discountValue: {
      type: Number,
      required: [
        true,
        "Discount value is required.",
      ],
      min: [
        0,
        "Discount cannot be negative.",
      ],
    },

    salePrice: {
      type: Number,
      required: [
        true,
        "Sale price is required.",
      ],
      min: [
        0,
        "Sale price cannot be negative.",
      ],
    },

    startDate: {
      type: Date,
      required: [
        true,
        "Start date is required.",
      ],
    },

    endDate: {
      type: Date,
      required: [
        true,
        "End date is required.",
      ],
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
  "Deal",
  dealSchema
);