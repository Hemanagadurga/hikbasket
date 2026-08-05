// ========================================
// IMPORTS
// ========================================

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// ========================================
// ROUTES
// ========================================

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const brandRoutes = require("./routes/brandRoutes");
const dealRoutes = require("./routes/dealRoutes");
const guideRoutes = require("./routes/guideRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const userAuthRoutes = require("./routes/userAuthRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");

// ========================================
// CREATE EXPRESS APP
// ========================================

const app = express();

// ========================================
// BASIC SECURITY / SERVER SETTINGS
// ========================================

// Hide Express information
app.disable("x-powered-by");

// Limit JSON request size
app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  "http://localhost:5173",

  // Production frontend URL
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Thunder Client,
      // Postman and server-to-server requests
      if (!origin) {
        return callback(null, true);
      }

      if (
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }

      const corsError =
        new Error(
          "Not allowed by CORS"
        );

      corsError.statusCode = 403;

      return callback(
        corsError
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ========================================
// HEALTH CHECK
// ========================================

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message:
      "HikBasket API is running.",
  });
});

app.get(
  "/api/health",
  (req, res) => {
    return res.status(200).json({
      success: true,
      status: "ok",
      service: "HikBasket API",
    });
  }
);

// ========================================
// ADMIN AUTH
// ========================================

app.use(
  "/api/auth",
  authRoutes
);

// ========================================
// CUSTOMER AUTH
// ========================================

app.use(
  "/api/users/auth",
  userAuthRoutes
);

// ========================================
// PRODUCTS
// ========================================

app.use(
  "/api/products",
  productRoutes
);

// ========================================
// CATEGORIES
// ========================================

app.use(
  "/api/categories",
  categoryRoutes
);

// ========================================
// BRANDS
// ========================================

app.use(
  "/api/brands",
  brandRoutes
);

// ========================================
// DEALS
// ========================================

app.use(
  "/api/deals",
  dealRoutes
);

// ========================================
// BUYING GUIDES
// ========================================

app.use(
  "/api/guides",
  guideRoutes
);

// ========================================
// REVIEWS
// ========================================

app.use(
  "/api/reviews",
  reviewRoutes
);

// ========================================
// WISHLIST
// ========================================

app.use(
  "/api/wishlist",
  wishlistRoutes
);

// ========================================
// API 404
// ========================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message:
      "API route not found.",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    const statusCode =
      error.statusCode ||
      error.status ||
      500;

    // Log details only on backend
    console.error(
      `[${req.method}] ${req.originalUrl}`,
      error.message
    );

    // CORS
    if (
      error.message ===
      "Not allowed by CORS"
    ) {
      return res
        .status(403)
        .json({
          success: false,
          message:
            "This origin is not allowed to access the HikBasket API.",
        });
    }

    // Bad JSON
    if (
      error instanceof
        SyntaxError &&
      error.status === 400 &&
      "body" in error
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid JSON request body.",
        });
    }

    return res
      .status(statusCode)
      .json({
        success: false,

        message:
          statusCode === 500
            ? "Something went wrong on the server."
            : error.message ||
              "Request failed.",
      });
  }
);

// ========================================
// START SERVER
// ========================================

const PORT =
  process.env.PORT ||
  5000;

const startServer =
  async () => {
    try {
      await connectDB();

      app.listen(
        PORT,
        () => {
          console.log(
            `🚀 HikBasket API running on port ${PORT}`
          );

          console.log(
            `🌍 Environment: ${
              process.env.NODE_ENV ||
              "development"
            }`
          );
        }
      );
    } catch (error) {
      console.error(
        "❌ Server startup failed:",
        error.message
      );

      process.exit(1);
    }
  };

startServer();