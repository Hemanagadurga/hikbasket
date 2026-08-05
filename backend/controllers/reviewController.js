const mongoose =
  require("mongoose");

const Review =
  require("../models/Review");

const Product =
  require("../models/Product");

const updateProductReviewStats =
  async (productId) => {
    const reviews =
      await Review.find({
        productId,
      });

    const reviewCount =
      reviews.length;

    const averageRating =
      reviewCount === 0
        ? 0
        : reviews.reduce(
            (
              total,
              review
            ) =>
              total +
              Number(
                review.rating ||
                  0
              ),
            0
          ) /
          reviewCount;

    await Product.findByIdAndUpdate(
      productId,
      {
        rating:
          Number(
            averageRating.toFixed(
              1
            )
          ),

        reviews:
          reviewCount,
      }
    );
  };

// GET reviews for product
const getReviewsByProduct = async (
  req,
  res
) => {
  try {
    const {
      productId,
    } = req.params;

    if (
      !mongoose.isValidObjectId(
        productId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid product ID.",
      });
    }

    const product =
      await Product.findById(
        productId
      );

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found.",
      });
    }

    const reviews =
      await Review.find({
        productId,
      }).sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error(
      "Get reviews error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load reviews.",
    });
  }
};

// CREATE review
const createReview = async (
  req,
  res
) => {
  try {
    const {
      productId,
      name,
      rating,
      comment,
    } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message:
          "Product ID is required.",
      });
    }

    if (
      !mongoose.isValidObjectId(
        productId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid product ID.",
      });
    }

    const cleanName =
      typeof name === "string"
        ? name.trim()
        : "";

    const cleanComment =
      typeof comment ===
      "string"
        ? comment.trim()
        : "";

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        message:
          "Reviewer name is required.",
      });
    }

    if (!cleanComment) {
      return res.status(400).json({
        success: false,
        message:
          "Review comment is required.",
      });
    }

    const numericRating =
      Number(rating);

    if (
      Number.isNaN(
        numericRating
      ) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Rating must be between 1 and 5.",
      });
    }

    if (
      cleanComment.length <
      5
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Review must contain at least 5 characters.",
      });
    }

    const product =
      await Product.findById(
        productId
      );

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found.",
      });
    }

    const review =
      await Review.create({
        productId,
        name:
          cleanName,
        rating:
          numericRating,
        comment:
          cleanComment,
      });

    await updateProductReviewStats(
      productId
    );

    return res.status(201).json({
      success: true,
      message:
        "Review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error(
      "Create review error:",
      error.message
    );

    if (
      error.name ===
      "ValidationError"
    ) {
      const firstError =
        Object.values(
          error.errors
        )[0];

      return res.status(400).json({
        success: false,
        message:
          firstError?.message ||
          "Invalid review data.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to submit review.",
    });
  }
};

// DELETE review
const deleteReview = async (
  req,
  res
) => {
  try {
    const {
      reviewId,
    } = req.params;

    if (
      !mongoose.isValidObjectId(
        reviewId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid review ID.",
      });
    }

    const review =
      await Review.findById(
        reviewId
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message:
          "Review not found.",
      });
    }

    const productId =
      review.productId;

    await review.deleteOne();

    await updateProductReviewStats(
      productId
    );

    return res.status(200).json({
      success: true,
      message:
        "Review deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete review error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to delete review.",
    });
  }
};

// MARK HELPFUL
const markReviewHelpful = async (
  req,
  res
) => {
  try {
    const {
      reviewId,
    } = req.params;

    if (
      !mongoose.isValidObjectId(
        reviewId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid review ID.",
      });
    }

    const review =
      await Review.findByIdAndUpdate(
        reviewId,
        {
          $inc: {
            helpful: 1,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message:
          "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Review marked as helpful.",
      review,
    });
  } catch (error) {
    console.error(
      "Helpful review error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to update helpful count.",
    });
  }
};

module.exports = {
  getReviewsByProduct,
  createReview,
  deleteReview,
  markReviewHelpful,
};