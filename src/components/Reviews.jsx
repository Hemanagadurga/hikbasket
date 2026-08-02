import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "../styles/reviews.css";

function Reviews({ productId }) {
  const { isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState([]);

  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [sortOption, setSortOption] =
    useState("newest");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  // ========================================
  // LOAD REVIEWS FROM MONGODB
  // ========================================

  useEffect(() => {
    const fetchReviews = async () => {
      if (!productId) {
        return;
      }

      try {
        setLoading(true);

        const response = await api.get(
          `/reviews/product/${productId}`
        );

        const reviewData = Array.isArray(
          response.data
        )
          ? response.data
          : response.data.reviews || [];

        setReviews(reviewData);
      } catch (error) {
        console.error(
          "Unable to load reviews:",
          error
        );

        setMessage(
          error.response?.data?.message ||
            "Unable to load reviews."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  // ========================================
  // AVERAGE RATING
  // ========================================

  const averageRating = useMemo(() => {
    if (reviews.length === 0) {
      return 0;
    }

    const totalRating = reviews.reduce(
      (total, review) =>
        total + Number(review.rating || 0),
      0
    );

    return totalRating / reviews.length;
  }, [reviews]);

  // ========================================
  // RATING DISTRIBUTION
  // ========================================

  const ratingCounts = useMemo(() => {
    const counts = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    reviews.forEach((review) => {
      const reviewRating = Number(review.rating);

      if (counts[reviewRating] !== undefined) {
        counts[reviewRating] += 1;
      }
    });

    return counts;
  }, [reviews]);

  // ========================================
  // SORT REVIEWS
  // ========================================

  const sortedReviews = useMemo(() => {
    const copiedReviews = [...reviews];

    if (sortOption === "highest") {
      return copiedReviews.sort(
        (first, second) =>
          Number(second.rating) -
          Number(first.rating)
      );
    }

    if (sortOption === "lowest") {
      return copiedReviews.sort(
        (first, second) =>
          Number(first.rating) -
          Number(second.rating)
      );
    }

    if (sortOption === "helpful") {
      return copiedReviews.sort(
        (first, second) =>
          Number(second.helpful || 0) -
          Number(first.helpful || 0)
      );
    }

    return copiedReviews.sort(
      (first, second) =>
        new Date(second.createdAt) -
        new Date(first.createdAt)
    );
  }, [reviews, sortOption]);

  // ========================================
  // SUBMIT REVIEW
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    if (!comment.trim()) {
      setMessage("Please write your review.");
      return;
    }

    if (comment.trim().length < 5) {
      setMessage(
        "Your review should contain at least 5 characters."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      const response = await api.post(
        "/reviews",
        {
          productId,
          name: name.trim(),
          rating,
          comment: comment.trim(),
        }
      );

      const newReview = response.data.review;

      setReviews((currentReviews) => [
        newReview,
        ...currentReviews,
      ]);

      setName("");
      setRating(5);
      setComment("");

      setMessage(
        "Review submitted successfully."
      );
    } catch (error) {
      console.error(
        "Unable to submit review:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to submit review."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ========================================
  // DELETE REVIEW
  // ========================================

  const handleDelete = async (reviewId) => {
    const shouldDelete = window.confirm(
      "Do you want to delete this review?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await api.delete(
        `/reviews/${reviewId}`
      );

      setReviews((currentReviews) =>
        currentReviews.filter(
          (review) =>
            (review._id || review.id) !==
            reviewId
        )
      );

      setMessage(
        "Review deleted successfully."
      );
    } catch (error) {
      console.error(
        "Unable to delete review:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to delete review."
      );
    }
  };

  // ========================================
  // HELPFUL
  // ========================================

  const handleHelpful = async (reviewId) => {
    try {
      const response = await api.patch(
        `/reviews/${reviewId}/helpful`
      );

      const updatedReview =
        response.data.review;

      setReviews((currentReviews) =>
        currentReviews.map((review) => {
          const currentId =
            review._id || review.id;

          if (currentId === reviewId) {
            return updatedReview;
          }

          return review;
        })
      );
    } catch (error) {
      console.error(
        "Unable to mark review helpful:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to update helpful count."
      );
    }
  };

  return (
    <section className="reviews-section">
      <div className="reviews-heading">
        <div>
          <p className="reviews-label">
            Customer feedback
          </p>

          <h2>Customer Reviews</h2>
        </div>

        <div className="reviews-summary-score">
          <strong>
            {averageRating.toFixed(1)}
          </strong>

          <span>out of 5</span>
        </div>
      </div>

      <div className="reviews-overview">
        <div className="average-rating-card">
          <strong>
            {averageRating.toFixed(1)}
          </strong>

          <div className="average-rating-stars">
            {[1, 2, 3, 4, 5].map(
              (star) => (
                <Star
                  key={star}
                  size={22}
                  fill={
                    star <=
                    Math.round(
                      averageRating
                    )
                      ? "currentColor"
                      : "none"
                  }
                />
              )
            )}
          </div>

          <p>
            Based on {reviews.length}{" "}
            {reviews.length === 1
              ? "review"
              : "reviews"}
          </p>
        </div>

        <div className="rating-distribution">
          {[5, 4, 3, 2, 1].map(
            (star) => {
              const percentage =
                reviews.length === 0
                  ? 0
                  : (ratingCounts[star] /
                      reviews.length) *
                    100;

              return (
                <div
                  className="rating-row"
                  key={star}
                >
                  <span>{star} ★</span>

                  <div className="rating-progress">
                    <div
                      className="rating-progress-value"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <small>
                    {ratingCounts[star]}
                  </small>
                </div>
              );
            }
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="review-form"
      >
        <h3>Write a Review</h3>

        <div className="review-form-row">
          <div className="review-field">
            <label htmlFor="review-name">
              Your name
            </label>

            <input
              id="review-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              maxLength={40}
              onChange={(event) => {
                setName(
                  event.target.value
                );
                setMessage("");
              }}
            />
          </div>

          <div className="review-field">
            <label htmlFor="review-rating">
              Your rating
            </label>

            <select
              id="review-rating"
              value={rating}
              onChange={(event) =>
                setRating(
                  Number(
                    event.target.value
                  )
                )
              }
            >
              <option value={5}>
                ★★★★★ Excellent
              </option>

              <option value={4}>
                ★★★★☆ Very good
              </option>

              <option value={3}>
                ★★★☆☆ Good
              </option>

              <option value={2}>
                ★★☆☆☆ Fair
              </option>

              <option value={1}>
                ★☆☆☆☆ Poor
              </option>
            </select>
          </div>
        </div>

        <div className="review-field">
          <label htmlFor="review-comment">
            Your review
          </label>

          <textarea
            id="review-comment"
            placeholder="Share your experience with this product..."
            rows={5}
            value={comment}
            maxLength={500}
            onChange={(event) => {
              setComment(
                event.target.value
              );
              setMessage("");
            }}
          />

          <small className="review-character-count">
            {comment.length}/500
          </small>
        </div>

        {message && (
          <p className="review-message">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="review-submit-button"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Submitting..."
            : "Submit Review"}
        </button>
      </form>

      <div className="reviews-list-header">
        <h3>
          All Reviews
          <span>({reviews.length})</span>
        </h3>

        <select
          value={sortOption}
          onChange={(event) =>
            setSortOption(
              event.target.value
            )
          }
          aria-label="Sort reviews"
        >
          <option value="newest">
            Newest first
          </option>

          <option value="highest">
            Highest rating
          </option>

          <option value="lowest">
            Lowest rating
          </option>

          <option value="helpful">
            Most helpful
          </option>
        </select>
      </div>

      <div className="reviews-list">
        {loading ? (
          <div className="reviews-empty">
            <h3>Loading reviews...</h3>
          </div>
        ) : sortedReviews.length ===
          0 ? (
          <div className="reviews-empty">
            <h3>No reviews yet</h3>

            <p>
              Be the first person to
              review this product.
            </p>
          </div>
        ) : (
          sortedReviews.map(
            (review) => {
              const reviewId =
                review._id ||
                review.id;

              return (
                <article
                  key={reviewId}
                  className="review-card"
                >
                  <div className="review-card-header">
                    <div>
                      <div className="review-user">
                        {review.name
                          ?.charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <h4>
                          {review.name}
                        </h4>

                        <small>
                          {new Date(
                            review.createdAt
                          ).toLocaleDateString(
                            "en-IN",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </small>
                      </div>
                    </div>

                    {isAuthenticated && (
                      <button
                        type="button"
                        className="review-delete-button"
                        aria-label="Delete review"
                        onClick={() =>
                          handleDelete(
                            reviewId
                          )
                        }
                      >
                        <Trash2
                          size={17}
                        />
                      </button>
                    )}
                  </div>

                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map(
                      (star) => (
                        <Star
                          key={star}
                          size={18}
                          fill={
                            star <=
                            Number(
                              review.rating
                            )
                              ? "currentColor"
                              : "none"
                          }
                        />
                      )
                    )}
                  </div>

                  <p className="review-comment">
                    {review.comment}
                  </p>

                  <button
                    type="button"
                    className="review-helpful-button"
                    onClick={() =>
                      handleHelpful(
                        reviewId
                      )
                    }
                  >
                    <ThumbsUp size={16} />

                    Helpful (
                    {review.helpful ||
                      0}
                    )
                  </button>
                </article>
              );
            }
          )
        )}
      </div>
    </section>
  );
}

export default Reviews;