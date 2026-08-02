const express = require("express");

const {
  getReviewsByProduct,
  createReview,
  deleteReview,
  markReviewHelpful,
} = require("../controllers/reviewController");

const router = express.Router();

// Get reviews for one product
router.get(
  "/product/:productId",
  getReviewsByProduct
);

// Create review
router.post(
  "/",
  createReview
);

// Delete review
router.delete(
  "/:reviewId",
  deleteReview
);

// Mark review as helpful
router.patch(
  "/:reviewId/helpful",
  markReviewHelpful
);

module.exports = router;