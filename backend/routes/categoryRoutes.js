const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  protectAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// ADMIN PROTECTED ROUTES
router.post(
  "/",
  protectAdmin,
  createCategory
);

router.put(
  "/:id",
  protectAdmin,
  updateCategory
);

router.delete(
  "/:id",
  protectAdmin,
  deleteCategory
);

module.exports = router;