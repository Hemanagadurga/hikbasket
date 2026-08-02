import {
  GitCompareArrows,
  Heart,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";

function ProductCard({ product }) {
  const {
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useWishlist();

  const {
    addToCompare,
    removeFromCompare,
    isCompared,
  } = useCompare();

  const productId = product?._id || product?.id;

  const wishlisted = isWishlisted(productId);
  const compared = isCompared(productId);

  const handleWishlist = () => {
    if (wishlisted) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(product);
    }
  };

  const handleCompare = () => {
    if (compared) {
      removeFromCompare(productId);
    } else {
      addToCompare(product);
    }
  };

  const formattedPrice = new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }
  ).format(Number(product.price || 0));

  const rating = Number(product.rating || 0);
  const fullStars = Math.min(
    5,
    Math.max(0, Math.round(rating))
  );

  return (
    <article className="catalog-product-card">
      <div className="catalog-product-image-area">
        <div className="catalog-product-actions">
          <button
            type="button"
            aria-label={
              wishlisted
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
            className={`wishlist-btn ${
              wishlisted ? "active" : ""
            }`}
            onClick={handleWishlist}
          >
            <Heart
              size={18}
              fill={wishlisted ? "#ef4444" : "none"}
              color={
                wishlisted
                  ? "#ef4444"
                  : "currentColor"
              }
            />
          </button>

          <button
            type="button"
            aria-label={
              compared
                ? "Remove from compare"
                : "Compare product"
            }
            className={`compare-btn ${
              compared ? "active" : ""
            }`}
            onClick={handleCompare}
          >
            <GitCompareArrows
              size={18}
              color={
                compared
                  ? "#2563eb"
                  : "currentColor"
              }
            />
          </button>
        </div>

        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image}
            alt={product.name}
          />
        </Link>
      </div>

      <div className="catalog-product-content">
        <p className="catalog-product-category">
          {product.category}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="catalog-product-name"
        >
          {product.name}
        </Link>

        <div className="catalog-product-rating">
          <span className="rating-stars">
            {"★".repeat(fullStars)}
            {"☆".repeat(5 - fullStars)}
          </span>

          <span>{rating}</span>

          <small>
            ({Number(product.reviews || 0)})
          </small>
        </div>

        <strong className="catalog-product-price">
          {formattedPrice}
        </strong>

        <Link
          to={`/product/${product.slug}`}
          className="view-details-btn"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;