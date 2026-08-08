const mongoose = require("mongoose");

const Product = require("../models/Product");

// ========================================
// HELPERS
// ========================================

const createSlug = (value = "") => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const cleanString = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  return value.trim();
};

const cleanArray = (value) => {
  if (!Array.isArray(value)) {
    return value;
  }

  return value
    .map((item) =>
      typeof item === "string"
        ? item.trim()
        : item
    )
    .filter(Boolean);
};

// ========================================
// AMAZON IMPORT HELPERS
// ========================================

const getMarketplaceFromUrl = (
  urlString = ""
) => {
  try {
    const url =
      new URL(urlString);

    const hostname =
      url.hostname
        .toLowerCase()
        .replace(/^www\./, "");

    // Amazon India
    if (
      hostname === "amazon.in" ||
      hostname.endsWith(".amazon.in")
    ) {
      return "amazon";
    }

    // Amazon short link
    if (
      hostname === "amzn.in" ||
      hostname.endsWith(".amzn.in")
    ) {
      return "amazon-short";
    }

    // Future marketplace support
    if (
      hostname === "meesho.com" ||
      hostname.endsWith(".meesho.com")
    ) {
      return "meesho";
    }

    if (
      hostname === "flipkart.com" ||
      hostname.endsWith(".flipkart.com")
    ) {
      return "flipkart";
    }

    return "unsupported";
  } catch {
    return "invalid";
  }
};

const extractAmazonAsin = (
  urlString = ""
) => {
  try {
    const url =
      new URL(urlString);

    const fullUrl =
      `${url.pathname}${url.search}`;

    const patterns = [
      /\/dp\/([A-Z0-9]{10})(?:[/?]|$)/i,

      /\/gp\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,

      /\/gp\/aw\/d\/([A-Z0-9]{10})(?:[/?]|$)/i,

      /\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
    ];

    for (
      const pattern of patterns
    ) {
      const match =
        fullUrl.match(pattern);

      if (match?.[1]) {
        return match[1]
          .toUpperCase();
      }
    }

    return "";
  } catch {
    return "";
  }
};

// ========================================
// NORMALIZE PRODUCT INPUT
// ========================================

const normalizeProductData = (
  body,
  isUpdate = false
) => {
  const data = {};

  const stringFields = [
    "name",
    "slug",
    "category",
    "categorySlug",
    "brand",
    "image",
    "shortDescription",
    "description",
    "bestFor",
    "amazonLink",
    "flipkartLink",
    "stock",
  ];

  stringFields.forEach(
    (field) => {
      if (
        body[field] !== undefined
      ) {
        data[field] =
          cleanString(
            body[field]
          );
      }
    }
  );

  // Generate product slug
  if (
    body.slug !== undefined
  ) {
    data.slug =
      createSlug(
        body.slug
      );
  } else if (
    !isUpdate &&
    body.name
  ) {
    data.slug =
      createSlug(
        body.name
      );
  }

  // Generate category slug
  if (
    body.categorySlug !==
    undefined
  ) {
    data.categorySlug =
      createSlug(
        body.categorySlug
      );
  } else if (
    !isUpdate &&
    body.category
  ) {
    data.categorySlug =
      createSlug(
        body.category
      );
  }

  const numberFields = [
    "price",
    "oldPrice",
    "rating",
    "reviews",
  ];

  numberFields.forEach(
    (field) => {
      if (
        body[field] !==
        undefined
      ) {
        data[field] =
          Number(
            body[field]
          );
      }
    }
  );

  if (
    body.featured !==
    undefined
  ) {
    data.featured =
      Boolean(
        body.featured
      );
  }

  const arrayFields = [
    "specifications",
    "pros",
    "cons",
  ];

  arrayFields.forEach(
    (field) => {
      if (
        body[field] !==
        undefined
      ) {
        data[field] =
          cleanArray(
            body[field]
          );
      }
    }
  );

  return data;
};

// ========================================
// VALIDATE NUMBER INPUT
// ========================================

const validateNumbers = (
  data
) => {
  const fields = [
    "price",
    "oldPrice",
    "rating",
    "reviews",
  ];

  for (
    const field of fields
  ) {
    if (
      data[field] !==
        undefined &&
      Number.isNaN(
        data[field]
      )
    ) {
      return `${field} must be a valid number.`;
    }
  }

  return null;
};

// ========================================
// GET ALL PRODUCTS
// ========================================

const getProducts = async (
  req,
  res
) => {
  try {
    const products =
      await Product.find()
        .sort({
          createdAt: -1,
        });

    return res
      .status(200)
      .json({
        success: true,
        count:
          products.length,
        products,
      });
  } catch (error) {
    console.error(
      "Get products error:",
      error.message
    );

    return res
      .status(500)
      .json({
        success: false,
        message:
          "Unable to fetch products.",
      });
  }
};

// ========================================
// GET PRODUCT BY ID
// ========================================

const getProductById = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    if (
      !mongoose
        .isValidObjectId(id)
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid product ID.",
        });
    }

    const product =
      await Product.findById(
        id
      );

    if (!product) {
      return res
        .status(404)
        .json({
          success: false,
          message:
            "Product not found.",
        });
    }

    return res
      .status(200)
      .json({
        success: true,
        product,
      });
  } catch (error) {
    console.error(
      "Get product error:",
      error.message
    );

    return res
      .status(500)
      .json({
        success: false,
        message:
          "Unable to fetch product.",
      });
  }
};

// ========================================
// GET PRODUCT BY SLUG
// ========================================

const getProductBySlug =
  async (
    req,
    res
  ) => {
    try {
      const slug =
        createSlug(
          req.params.slug
        );

      if (!slug) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid product slug.",
          });
      }

      const product =
        await Product.findOne({
          slug,
        });

      if (!product) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Product not found.",
          });
      }

      return res
        .status(200)
        .json({
          success: true,
          product,
        });
    } catch (error) {
      console.error(
        "Get product by slug error:",
        error.message
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Unable to fetch product.",
        });
    }
  };

// ========================================
// CREATE PRODUCT
// ADMIN ONLY
// ========================================

const createProduct = async (
  req,
  res
) => {
  try {
    const data =
      normalizeProductData(
        req.body
      );

    // Required fields
    if (!data.name) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product name is required.",
        });
    }

    if (!data.category) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product category is required.",
        });
    }

    if (
      data.price ===
      undefined
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product price is required.",
        });
    }

    const numberError =
      validateNumbers(
        data
      );

    if (numberError) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            numberError,
        });
    }

    // Price validation
    if (
      data.price < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product price cannot be negative.",
        });
    }

    if (
      data.oldPrice !==
        undefined &&
      data.oldPrice < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Old price cannot be negative.",
        });
    }

    if (
      data.oldPrice > 0 &&
      data.oldPrice <
        data.price
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Old price cannot be lower than the current price.",
        });
    }

    if (
      data.rating !==
        undefined &&
      (
        data.rating < 0 ||
        data.rating > 5
      )
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Rating must be between 0 and 5.",
        });
    }

    if (
      data.reviews !==
        undefined &&
      data.reviews < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Review count cannot be negative.",
        });
    }

    // Generate slug
    if (!data.slug) {
      data.slug =
        createSlug(
          data.name
        );
    }

    // Generate category slug
    if (
      !data.categorySlug
    ) {
      data.categorySlug =
        createSlug(
          data.category
        );
    }

    const existingProduct =
      await Product.findOne({
        slug: data.slug,
      });

    if (
      existingProduct
    ) {
      return res
        .status(409)
        .json({
          success: false,
          message:
            "A product with this slug already exists.",
        });
    }

    const product =
      await Product.create(
        data
      );

    return res
      .status(201)
      .json({
        success: true,
        message:
          "Product created successfully.",
        product,
      });
  } catch (error) {
    console.error(
      "Create product error:",
      error.message
    );

    if (
      error.code ===
      11000
    ) {
      return res
        .status(409)
        .json({
          success: false,
          message:
            "A product with this slug already exists.",
        });
    }

    if (
      error.name ===
      "ValidationError"
    ) {
      const firstError =
        Object.values(
          error.errors
        )[0];

      return res
        .status(400)
        .json({
          success: false,
          message:
            firstError
              ?.message ||
            "Invalid product data.",
        });
    }

    return res
      .status(400)
      .json({
        success: false,
        message:
          error.message ||
          "Unable to create product.",
      });
  }
};

// ========================================
// UPDATE PRODUCT
// ADMIN ONLY
// ========================================

const updateProduct = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    if (
      !mongoose
        .isValidObjectId(id)
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid product ID.",
        });
    }

    const existingProduct =
      await Product.findById(
        id
      );

    if (
      !existingProduct
    ) {
      return res
        .status(404)
        .json({
          success: false,
          message:
            "Product not found.",
        });
    }

    const data =
      normalizeProductData(
        req.body,
        true
      );

    const numberError =
      validateNumbers(
        data
      );

    if (numberError) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            numberError,
        });
    }

    if (
      data.name !==
        undefined &&
      !data.name
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product name cannot be empty.",
        });
    }

    if (
      data.category !==
        undefined &&
      !data.category
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product category cannot be empty.",
        });
    }

    if (
      data.price !==
        undefined &&
      data.price < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Product price cannot be negative.",
        });
    }

    if (
      data.oldPrice !==
        undefined &&
      data.oldPrice < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Old price cannot be negative.",
        });
    }

    if (
      data.rating !==
        undefined &&
      (
        data.rating < 0 ||
        data.rating > 5
      )
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Rating must be between 0 and 5.",
        });
    }

    if (
      data.reviews !==
        undefined &&
      data.reviews < 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Review count cannot be negative.",
        });
    }

    const finalPrice =
      data.price !==
      undefined
        ? data.price
        : existingProduct
            .price;

    const finalOldPrice =
      data.oldPrice !==
      undefined
        ? data.oldPrice
        : existingProduct
            .oldPrice;

    if (
      finalOldPrice > 0 &&
      finalOldPrice <
        finalPrice
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Old price cannot be lower than the current price.",
        });
    }

    if (
      data.slug !==
      undefined
    ) {
      if (!data.slug) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Product slug cannot be empty.",
          });
      }

      const duplicate =
        await Product.findOne({
          slug:
            data.slug,

          _id: {
            $ne: id,
          },
        });

      if (
        duplicate
      ) {
        return res
          .status(409)
          .json({
            success: false,
            message:
              "A product with this slug already exists.",
          });
      }
    }

    const product =
      await Product
        .findByIdAndUpdate(
          id,
          data,
          {
            new: true,
            runValidators:
              true,
          }
        );

    return res
      .status(200)
      .json({
        success: true,
        message:
          "Product updated successfully.",
        product,
      });
  } catch (error) {
    console.error(
      "Update product error:",
      error.message
    );

    if (
      error.code ===
      11000
    ) {
      return res
        .status(409)
        .json({
          success: false,
          message:
            "A product with this slug already exists.",
        });
    }

    if (
      error.name ===
      "ValidationError"
    ) {
      const firstError =
        Object.values(
          error.errors
        )[0];

      return res
        .status(400)
        .json({
          success: false,
          message:
            firstError
              ?.message ||
            "Invalid product data.",
        });
    }

    return res
      .status(400)
      .json({
        success: false,
        message:
          error.message ||
          "Unable to update product.",
      });
  }
};

// ========================================
// DELETE PRODUCT
// ADMIN ONLY
// ========================================

const deleteProduct = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    if (
      !mongoose
        .isValidObjectId(id)
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid product ID.",
        });
    }

    const product =
      await Product
        .findByIdAndDelete(
          id
        );

    if (!product) {
      return res
        .status(404)
        .json({
          success: false,
          message:
            "Product not found.",
        });
    }

    return res
      .status(200)
      .json({
        success: true,
        message:
          "Product deleted successfully.",
      });
  } catch (error) {
    console.error(
      "Delete product error:",
      error.message
    );

    return res
      .status(500)
      .json({
        success: false,
        message:
          "Unable to delete product.",
      });
  }
};

// ========================================
// SEARCH PRODUCTS
// ========================================

const searchProducts = async (
  req,
  res
) => {
  try {
    const query =
      String(
        req.query.q ||
        ""
      )
        .trim()
        .slice(
          0,
          100
        );

    if (!query) {
      return res
        .status(200)
        .json({
          success: true,
          count: 0,
          products: [],
        });
    }

    const escapedQuery =
      query.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

    const products =
      await Product.find({
        $or: [
          {
            name: {
              $regex:
                escapedQuery,
              $options:
                "i",
            },
          },

          {
            category: {
              $regex:
                escapedQuery,
              $options:
                "i",
            },
          },

          {
            brand: {
              $regex:
                escapedQuery,
              $options:
                "i",
            },
          },

          {
            shortDescription: {
              $regex:
                escapedQuery,
              $options:
                "i",
            },
          },

          {
            description: {
              $regex:
                escapedQuery,
              $options:
                "i",
            },
          },
        ],
      })
        .sort({
          createdAt: -1,
        })
        .limit(50);

    return res
      .status(200)
      .json({
        success: true,
        count:
          products.length,
        products,
      });
  } catch (error) {
    console.error(
      "Search products error:",
      error.message
    );

    return res
      .status(500)
      .json({
        success: false,
        message:
          "Search failed.",
      });
  }
};

// ========================================
// SMART IMPORT PRODUCT PREVIEW
// ADMIN ONLY
// ========================================

const importProductPreview =
  async (
    req,
    res
  ) => {
    try {
      const productUrl =
        String(
          req.body?.url ||
          ""
        ).trim();

      if (!productUrl) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Product URL is required.",
          });
      }

      // ========================================
      // VALIDATE URL
      // ========================================

      let parsedUrl;

      try {
        parsedUrl =
          new URL(
            productUrl
          );
      } catch {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Please enter a valid product URL.",
          });
      }

      if (
        ![
          "http:",
          "https:",
        ].includes(
          parsedUrl.protocol
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Only HTTP and HTTPS URLs are supported.",
          });
      }

      // ========================================
      // DETECT MARKETPLACE
      // ========================================

      const marketplace =
        getMarketplaceFromUrl(
          productUrl
        );

      if (
        marketplace ===
        "invalid"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid product URL.",
          });
      }

      // ========================================
      // AMAZON SHORT URL
      // ========================================

      if (
        marketplace ===
        "amazon-short"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            marketplace:
              "Amazon",

            message:
              "Amazon short links cannot be imported yet. Open the actual product page and paste the full amazon.in URL.",
          });
      }

      // ========================================
      // MEESHO - FUTURE
      // ========================================

      if (
        marketplace ===
        "meesho"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            marketplace:
              "Meesho",

            message:
              "Meesho product import is not connected yet. Support can be added later.",
          });
      }

      // ========================================
      // FLIPKART - FUTURE
      // ========================================

      if (
        marketplace ===
        "flipkart"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            marketplace:
              "Flipkart",

            message:
              "Flipkart product import is not connected yet. Support can be added later.",
          });
      }

      // ========================================
      // UNSUPPORTED
      // ========================================

      if (
        marketplace ===
        "unsupported"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "This marketplace is not supported yet.",
          });
      }

      // ========================================
      // AMAZON
      // ========================================

      if (
        marketplace ===
        "amazon"
      ) {
        const asin =
          extractAmazonAsin(
            productUrl
          );

        if (!asin) {
          return res
            .status(400)
            .json({
              success: false,

              marketplace:
                "Amazon",

              message:
                "Amazon was detected, but the product ASIN could not be found. Paste the full Amazon product URL containing /dp/ASIN.",
            });
        }

        return res
          .status(200)
          .json({
            success: true,

            message:
              "Amazon product detected successfully.",

            import: {
              marketplace:
                "Amazon",

              marketplaceKey:
                "amazon",

              productId:
                asin,

              asin,

              sourceUrl:
                productUrl,

              dataProvider:
                "not-connected",

              canFetchProductData:
                false,
            },
          });
      }

      return res
        .status(400)
        .json({
          success: false,

          message:
            "Unable to identify the marketplace.",
        });
    } catch (error) {
      console.error(
        "Import product preview error:",
        error.message
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to analyze the product URL.",
        });
    }
  };

// ========================================
// EXPORTS
// ========================================

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  importProductPreview,
};