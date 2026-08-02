const Review = require("../models/Review");
const Product = require("../models/Product");

// GET reviews for one product
const getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({ productId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load reviews.",
      error: error.message,
    });
  }
};

// CREATE review
const createReview = async (req, res) => {
  try {
    const { productId, name, rating, comment } = req.body;

    if (!productId || !name || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message:
          "Product ID, name, rating and comment are required.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const numericRating = Number(rating);

    if (
      Number.isNaN(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (comment.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message:
          "Review must contain at least 5 characters.",
      });
    }

    const review = await Review.create({
      productId,
      name: name.trim(),
      rating: numericRating,
      comment: comment.trim(),
    });

    await updateProductReviewStats(productId);

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit review.",
      error: error.message,
    });
  }
};

// DELETE review
const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    const productId = review.productId;

    await review.deleteOne();

    await updateProductReviewStats(productId);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review.",
      error: error.message,
    });
  }
};

// MARK review helpful
const markReviewHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findByIdAndUpdate(
      reviewId,
      {
        $inc: {
          helpful: 1,
        },
      },
      {
        new: true,
      }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review marked as helpful.",
      review,
    });
  } catch (error) {
    console.error("Helpful review error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update helpful count.",
      error: error.message,
    });
  }
};

const updateProductReviewStats = async (productId) => {
  const reviews = await Review.find({ productId });

  const reviewCount = reviews.length;

  const averageRating =
    reviewCount === 0
      ? 0
      : reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviewCount;

  await Product.findByIdAndUpdate(productId, {
    rating: Number(averageRating.toFixed(1)),
    reviews: reviewCount,
  });
};

module.exports = {
  getReviewsByProduct,
  createReview,
  deleteReview,
  markReviewHelpful,
};