const express = require("express");

const {
  getDeals,
  getDealById,
  getActiveDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} = require("../controllers/dealController");

const {
  protectAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC
router.get("/active", getActiveDeals);

// ADMIN READ
router.get("/", protectAdmin, getDeals);

router.get(
  "/:id",
  protectAdmin,
  getDealById
);

// ADMIN CRUD
router.post(
  "/",
  protectAdmin,
  createDeal
);

router.put(
  "/:id",
  protectAdmin,
  updateDeal
);

router.delete(
  "/:id",
  protectAdmin,
  deleteDeal
);

module.exports = router;