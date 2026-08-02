const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const dns = require("dns");
const cookieParser = require("cookie-parser");

dotenv.config();

// Use Google DNS for MongoDB Atlas SRV records
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = require("./config/db");

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const guideRoutes = require("./routes/guideRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const brandRoutes = require("./routes/brandRoutes");
const dealRoutes = require("./routes/dealRoutes");
const userAuthRoutes = require(
  "./routes/userAuthRoutes"
);
const app = express();
const wishlistRoutes = require("./routes/wishlistRoutes");
// Middlewares
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to HikBasket Backend 🚀",
    version: "1.0.0",
  });
});

// API routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/guides", guideRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/deals", dealRoutes);
app.use(
  "/api/users/auth",
  userAuthRoutes
);
app.use("/api/wishlist", wishlistRoutes);
// 404 handler
// IMPORTANT: keep this AFTER all API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is missing. Check the backend/.env file."
      );
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `🚀 Server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("\n❌ Backend could not start.");
    console.error(error.message);
    process.exit(1);
  }
};

startServer();