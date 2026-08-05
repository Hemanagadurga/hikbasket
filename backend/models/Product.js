const mongoose =
  require("mongoose");

// ========================================
// OPTIONAL URL VALIDATOR
// ========================================

const isValidUrl = (
  value
) => {
  if (!value) {
    return true;
  }

  try {
    const url =
      new URL(value);

    return (
      url.protocol ===
        "http:" ||
      url.protocol ===
        "https:"
    );
  } catch {
    return false;
  }
};

// ========================================
// PRODUCT SCHEMA
// ========================================

const productSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,

        required: [
          true,
          "Product name is required.",
        ],

        trim: true,

        minlength: [
          2,
          "Product name must contain at least 2 characters.",
        ],

        maxlength: [
          200,
          "Product name is too long.",
        ],
      },

      slug: {
        type: String,

        required: [
          true,
          "Product slug is required.",
        ],

        unique: true,

        trim: true,

        lowercase: true,

        maxlength: [
          220,
          "Product slug is too long.",
        ],
      },

      category: {
        type: String,

        required: [
          true,
          "Product category is required.",
        ],

        trim: true,

        maxlength: [
          100,
          "Category name is too long.",
        ],
      },

      categorySlug: {
        type: String,

        required: [
          true,
          "Category slug is required.",
        ],

        trim: true,

        lowercase: true,

        maxlength: [
          120,
          "Category slug is too long.",
        ],
      },

      brand: {
        type: String,

        default: "",

        trim: true,

        maxlength: [
          100,
          "Brand name is too long.",
        ],
      },

      price: {
        type: Number,

        required: [
          true,
          "Product price is required.",
        ],

        min: [
          0,
          "Product price cannot be negative.",
        ],
      },

      oldPrice: {
        type: Number,

        default: 0,

        min: [
          0,
          "Old price cannot be negative.",
        ],
      },

      rating: {
        type: Number,

        default: 0,

        min: [
          0,
          "Rating cannot be below 0.",
        ],

        max: [
          5,
          "Rating cannot be greater than 5.",
        ],
      },

      reviews: {
        type: Number,

        default: 0,

        min: [
          0,
          "Review count cannot be negative.",
        ],
      },

      stock: {
        type: String,

        enum: {
          values: [
            "In Stock",
            "Limited Stock",
            "Out of Stock",
          ],

          message:
            "Invalid stock status.",
        },

        default:
          "In Stock",
      },

      // =================================
      // PRODUCT IMAGE URL
      // =================================

      image: {
        type: String,

        default: "",

        trim: true,

        validate: {
          validator:
            isValidUrl,

          message:
            "Product image must be a valid URL.",
        },
      },

      shortDescription: {
        type: String,

        default: "",

        trim: true,

        maxlength: [
          500,
          "Short description is too long.",
        ],
      },

      description: {
        type: String,

        default: "",

        trim: true,

        maxlength: [
          10000,
          "Product description is too long.",
        ],
      },

      bestFor: {
        type: String,

        default: "",

        trim: true,

        maxlength: [
          1000,
          "Best-for information is too long.",
        ],
      },

      specifications: {
        type: [String],

        default: [],
      },

      pros: {
        type: [String],

        default: [],
      },

      cons: {
        type: [String],

        default: [],
      },

      amazonLink: {
        type: String,

        default: "",

        trim: true,

        validate: {
          validator:
            isValidUrl,

          message:
            "Amazon link must be a valid URL.",
        },
      },

      flipkartLink: {
        type: String,

        default: "",

        trim: true,

        validate: {
          validator:
            isValidUrl,

          message:
            "Flipkart link must be a valid URL.",
        },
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

// ========================================
// PRICE VALIDATION
// ========================================

productSchema.pre(
  "validate",
  function () {
    if (
      this.oldPrice > 0 &&
      this.oldPrice <
        this.price
    ) {
      throw new Error(
        "Old price cannot be lower than the current product price."
      );
    }
  }
);

module.exports =
  mongoose.model(
    "Product",
    productSchema
  );