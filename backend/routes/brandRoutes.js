const express = require("express");

const {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} = require("../controllers/brandController");

const {
  protectAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getBrands);
router.get("/:id", getBrandById);

// ADMIN PROTECTED ROUTES
router.post(
  "/",
  protectAdmin,
  createBrand
);

router.put(
  "/:id",
  protectAdmin,
  updateBrand
);

router.delete(
  "/:id",
  protectAdmin,
  deleteBrand
);

module.exports = router;