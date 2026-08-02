const express = require("express");

const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} = require(
  "../controllers/wishlistController"
);

const {
  protectUser,
} = require(
  "../middleware/authMiddleware"
);

const router = express.Router();

router.get(
  "/",
  protectUser,
  getWishlist
);

router.post(
  "/",
  protectUser,
  addToWishlist
);

router.delete(
  "/clear",
  protectUser,
  clearWishlist
);

router.delete(
  "/:productId",
  protectUser,
  removeFromWishlist
);

module.exports = router;