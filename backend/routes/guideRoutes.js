const express = require("express");

const {
  getGuides,
  getGuideById,
  getGuideBySlug,
  createGuide,
  updateGuide,
  deleteGuide,
} = require("../controllers/guideController");

const router = express.Router();

// Public routes
router.get("/", getGuides);

router.get(
  "/slug/:slug",
  getGuideBySlug
);

router.get(
  "/:id",
  getGuideById
);

// Admin CRUD routes
// We'll add JWT protection after confirming everything works
router.post(
  "/",
  createGuide
);

router.put(
  "/:id",
  updateGuide
);

router.delete(
  "/:id",
  deleteGuide
);

module.exports = router;