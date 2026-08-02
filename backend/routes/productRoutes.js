const express = require("express");

const {
  getProducts,
  getProductById,
  getProductBySlug,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const {
  protectAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ========================================
// PUBLIC PRODUCT ROUTES
// ========================================

// Get all products
router.get("/", getProducts);

// Search products
router.get("/search", searchProducts);

// Get product using slug
router.get("/slug/:slug", getProductBySlug);

// Get one product using MongoDB ID
router.get("/:id", getProductById);


// ========================================
// ADMIN PROTECTED ROUTES
// ========================================

// Create new product
router.post(
  "/",
  protectAdmin,
  createProduct
);

// Update product
router.put(
  "/:id",
  protectAdmin,
  updateProduct
);

// Delete product
router.delete(
  "/:id",
  protectAdmin,
  deleteProduct
);

module.exports = router;