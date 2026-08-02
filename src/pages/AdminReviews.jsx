import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Star,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/admin-reviews.css";

function AdminReviews() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const [
        productsResponse,
      ] = await Promise.all([
        api.get("/products"),
      ]);

      const productData = Array.isArray(
        productsResponse.data
      )
        ? productsResponse.data
        : productsResponse.data.products || [];

      setProducts(productData);

      const reviewRequests = productData.map(
        (product) =>
          api.get(
            `/reviews/product/${product._id}`
          )
      );

      const reviewResponses =
        await Promise.all(reviewRequests);

      const allReviews = [];

      reviewResponses.forEach(
        (response, index) => {
          const product =
            productData[index];

          const reviewData = Array.isArray(
            response.data
          )
            ? response.data
            : response.data.reviews || [];

          reviewData.forEach((review) => {
            allReviews.push({
              ...review,
              productName: product.name,
              productSlug: product.slug,
            });
          });
        }
      );

      setReviews(allReviews);
    } catch (error) {
      console.error(
        "Unable to load admin reviews:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );
  }, [reviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) {
      return 0;
    }

    const total = reviews.reduce(
      (sum, review) =>
        sum + Number(review.rating || 0),
      0
    );

    return (
      total / reviews.length
    ).toFixed(1);
  }, [reviews]);

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Do you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/reviews/${reviewId}`
      );

      setReviews((current) =>
        current.filter(
          (review) =>
            (review._id || review.id) !==
            reviewId
        )
      );
    } catch (error) {
      console.error(
        "Unable to delete review:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to delete review."
      );
    }
  };

  return (
    <main className="admin-reviews-page">
      <div className="admin-reviews-container">
        <div className="admin-reviews-header">
          <div>
            <p className="admin-reviews-label">
              Customer feedback
            </p>

            <h1>Reviews Management</h1>

            <p>
              View and manage customer reviews
              from all products.
            </p>
          </div>

          <button
            type="button"
            className="admin-reviews-refresh"
            onClick={fetchData}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="admin-review-summary">
          <div className="admin-review-summary-card">
            <MessageSquare size={24} />

            <div>
              <strong>
                {reviews.length}
              </strong>

              <span>
                Total Reviews
              </span>
            </div>
          </div>

          <div className="admin-review-summary-card">
            <Star size={24} />

            <div>
              <strong>
                {averageRating}
              </strong>

              <span>
                Average Rating
              </span>
            </div>
          </div>

          <div className="admin-review-summary-card">
            <MessageSquare size={24} />

            <div>
              <strong>
                {products.length}
              </strong>

              <span>
                Products
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="admin-reviews-state">
            Loading reviews...
          </div>
        ) : errorMessage ? (
          <div className="admin-reviews-state error">
            {errorMessage}
          </div>
        ) : sortedReviews.length === 0 ? (
          <div className="admin-reviews-state">
            No reviews available yet.
          </div>
        ) : (
          <div className="admin-reviews-table-wrapper">
            <table className="admin-reviews-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Reviewer</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Helpful</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sortedReviews.map(
                  (review) => {
                    const reviewId =
                      review._id ||
                      review.id;

                    return (
                      <tr key={reviewId}>
                        <td>
                          <button
                            type="button"
                            className="admin-review-product-link"
                            onClick={() =>
                              navigate(
                                `/product/${review.productSlug}`
                              )
                            }
                          >
                            {review.productName}
                          </button>
                        </td>

                        <td>
                          {review.name}
                        </td>

                        <td>
                          <span className="admin-review-rating">
                            ⭐{" "}
                            {Number(
                              review.rating || 0
                            )}
                          </span>
                        </td>

                        <td>
                          <p className="admin-review-comment">
                            {review.comment}
                          </p>
                        </td>

                        <td>
                          {review.helpful || 0}
                        </td>

                        <td>
                          {review.createdAt
                            ? new Date(
                                review.createdAt
                              ).toLocaleDateString(
                                "en-IN"
                              )
                            : "—"}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="admin-review-delete"
                            onClick={() =>
                              handleDelete(
                                reviewId
                              )
                            }
                          >
                            <Trash2 size={17} />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminReviews;