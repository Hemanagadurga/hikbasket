import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  Check,
  ExternalLink,
  Heart,
  Scale,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import RatingStars from "../components/RatingStars";
import Reviews from "../components/Reviews";

import api from "../services/api";

import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";

function ProductDetails() {
  const { productSlug } = useParams();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [activeDeal, setActiveDeal] = useState(null);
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

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, productsResponse] =
          await Promise.all([
            api.get(`/products/slug/${productSlug}`),
            api.get("/products"),
          ]);

        const selectedProduct =
          productResponse.data.product;

        setProduct(normalizeProduct(selectedProduct));

        const products =
          productsResponse.data.products || [];

        setAllProducts(
          products.map((item) => normalizeProduct(item))
        );
      } catch (requestError) {
        console.error(
          "Unable to load product:",
          requestError
        );

        if (requestError.response?.status === 404) {
          setError("Product not found");
        } else {
          setError(
            requestError.response?.data?.message ||
              "Unable to load product details"
          );
        }

        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (productSlug) {
      fetchProductDetails();
    }
  }, [productSlug]);
  useEffect(() => {
  const fetchActiveDeal = async () => {
    if (!product?.id) {
      return;
    }

    try {
      const response = await api.get("/deals/active");

      const deals = Array.isArray(response.data)
        ? response.data
        : response.data.deals || [];

      const matchingDeal = deals.find((deal) => {
        const dealProduct =
          deal.productId?._id ||
          deal.productId ||
          deal.product?._id ||
          deal.product;

        return String(dealProduct) === String(product.id);
      });

      setActiveDeal(matchingDeal || null);
    } catch (error) {
      console.error(
        "Unable to load active product deal:",
        error
      );

      setActiveDeal(null);
    }
  };

  fetchActiveDeal();
}, [product?.id]);

  const relatedProducts = useMemo(() => {
    if (!product) {
      return [];
    }

    return allProducts
      .filter(
        (item) =>
          item.categorySlug === product.categorySlug &&
          item.id !== product.id
      )
      .slice(0, 3);
  }, [allProducts, product]);

  if (loading) {
    return (
      <main className="empty-page">
        <h1>Loading product...</h1>

        <p>Please wait while we load the product details.</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="empty-page">
        <h1>{error || "Product not found"}</h1>

        <p>
          The product you requested is unavailable, or the
          product address is incorrect.
        </p>

        <Link
          to="/categories"
          className="primary-button"
        >
          Browse products
        </Link>
      </main>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);

  const handleWishlist = () => {
    if (wishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleCompare = () => {
    if (compared) {
      removeFromCompare(product.id);
    } else {
      addToCompare(product);
    }
  };

  const normalPrice = Number(product.price) || 0;

const dealPrice = activeDeal
  ? Number(activeDeal.salePrice) || normalPrice
  : normalPrice;

const displayPrice = activeDeal
  ? dealPrice
  : normalPrice;

const displayOldPrice = activeDeal
  ? normalPrice
  : Number(product.oldPrice) || 0;

const formattedPrice =
  formatCurrency(displayPrice);

const formattedOldPrice =
  formatCurrency(displayOldPrice);

const discount = activeDeal
  ? activeDeal.discountType === "percentage"
    ? Number(activeDeal.discountValue) || 0
    : normalPrice > 0
      ? Math.round(
          ((normalPrice - dealPrice) /
            normalPrice) *
            100
        )
      : 0
  : displayOldPrice > displayPrice
    ? Math.round(
        ((displayOldPrice - displayPrice) /
          displayOldPrice) *
          100
      )
    : 0;

const isAvailable =
  product.stock &&
  product.stock.toLowerCase() !== "out of stock";

  const bestForItems = normalizeList(product.bestFor);
  const pros = normalizeList(product.pros);
  const cons = normalizeList(product.cons);

  const specifications = normalizeSpecifications(
    product.specifications
  );

  return (
    <main className="page-container">
      <section className="product-breadcrumb">
        <Link to="/">
          <ArrowLeft size={17} />
          Home
        </Link>

        <span>/</span>

        <Link to="/categories">Categories</Link>

        <span>/</span>

        <Link
          to={`/category/${product.categorySlug}`}
        >
          {product.category}
        </Link>

        <span>/</span>

        <p>{product.name}</p>
      </section>

      <section className="product-details-layout">
        <div className="product-details-image-section">
          <div className="product-main-image">
            {discount > 0 && (
              <span className="discount-badge">
                {discount}% OFF
              </span>
            )}

            <img
              src={product.image}
              alt={product.name}
            />
          </div>
        </div>

        <div className="product-details-content">
          <p className="product-details-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <p className="product-brand">
            Brand: <strong>{product.brand}</strong>
          </p>

          <RatingStars
            rating={product.rating}
            reviews={product.reviews}
          />

          <div className="product-details-price">
  <strong>{formattedPrice}</strong>

  {displayOldPrice > displayPrice && (
    <span>{formattedOldPrice}</span>
  )}

  {discount > 0 && (
    <small>Save {discount}%</small>
  )}
</div>

{activeDeal && (
  <div className="product-active-deal">
    <strong>
      🔥{" "}
      {activeDeal.title ||
        "Limited Time Deal"}
    </strong>

    {activeDeal.endDate && (
      <span>
        Offer ends{" "}
        {new Date(
          activeDeal.endDate
        ).toLocaleDateString(
          "en-IN",
          {
            day: "numeric",
            month: "short",
            year: "numeric",
          }
        )}
      </span>
    )}
  </div>
)}

          <p className="product-details-description">
            {product.description ||
              product.shortDescription}
          </p>

          <div className="product-availability">
            {isAvailable ? (
              <>
                <Check size={18} />

                <span>
                  {product.stock || "Available"}
                </span>
              </>
            ) : (
              <>
                <X size={18} />
                <span>Currently unavailable</span>
              </>
            )}
          </div>

          <div className="affiliate-buy-section">
            <p className="affiliate-buy-title">
              Check the latest price
            </p>

            <div className="affiliate-buttons">
              {product.amazonLink && (
                <a
                  href={product.amazonLink}
                  className="amazon-buy-button"
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                >
                  <ShoppingBag size={19} />
                  Buy on Amazon
                  <ExternalLink size={17} />
                </a>
              )}

              {product.flipkartLink && (
                <a
                  href={product.flipkartLink}
                  className="flipkart-buy-button"
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                >
                  <ShoppingBag size={19} />
                  Buy on Flipkart
                  <ExternalLink size={17} />
                </a>
              )}
            </div>
          </div>

          <div className="secondary-product-actions">
            <button
              type="button"
              className={`outline-action-button ${
                wishlisted ? "active" : ""
              }`}
              onClick={handleWishlist}
              aria-pressed={wishlisted}
            >
              <Heart
                size={19}
                fill={
                  wishlisted ? "#ef4444" : "none"
                }
                color={
                  wishlisted
                    ? "#ef4444"
                    : "currentColor"
                }
              />

              {wishlisted
                ? "Remove from wishlist"
                : "Add to wishlist"}
            </button>

            <button
              type="button"
              className={`outline-action-button ${
                compared ? "active" : ""
              }`}
              onClick={handleCompare}
              aria-pressed={compared}
            >
              <Scale
                size={19}
                color={
                  compared
                    ? "#2563eb"
                    : "currentColor"
                }
              />

              {compared
                ? "Remove from compare"
                : "Add to compare"}
            </button>
          </div>

          <div className="affiliate-message">
            <ShieldCheck size={20} />

            <p>
              HikBasket may earn a small commission when
              you purchase through these links. You do
              not pay any extra amount.
            </p>
          </div>
        </div>
      </section>

      <section className="product-information-section">
        <div className="product-overview-card">
          <p className="section-label">
            Product review
          </p>

          <h2>Should you consider this product?</h2>

          <p>
            {product.description ||
              product.shortDescription}
          </p>
        </div>

        <div className="product-review-summary">
          <article className="review-summary-card pros-card">
            <h2>Advantages</h2>

            {pros.length > 0 ? (
              <ul>
                {pros.map((pro) => (
                  <li key={pro}>
                    <Check size={18} />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No advantages added yet.</p>
            )}
          </article>

          <article className="review-summary-card cons-card">
            <h2>Disadvantages</h2>

            {cons.length > 0 ? (
              <ul>
                {cons.map((con) => (
                  <li key={con}>
                    <X size={18} />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No disadvantages added yet.</p>
            )}
          </article>

          <article className="review-summary-card best-for-card">
            <h2>Best for</h2>

            {bestForItems.length > 0 ? (
              <ul>
                {bestForItems.map((item) => (
                  <li key={item}>
                    <Check size={18} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Best-use information is not added yet.</p>
            )}
          </article>
        </div>
      </section>

      <section className="specifications-section">
        <div className="section-header">
          <div>
            <p className="section-label">
              Product information
            </p>

            <h2>Specifications</h2>
          </div>
        </div>

        {specifications.length > 0 ? (
          <div className="specifications-table">
            {specifications.map(
              ({ name, value }, index) => (
                <div
                  className="specification-row"
                  key={`${name}-${index}`}
                >
                  <strong>
                    {formatSpecificationName(name)}
                  </strong>

                  <span>{String(value)}</span>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="product-overview-card">
            <p>
              Specifications have not been added for this
              product yet.
            </p>
          </div>
        )}
      </section>

      <section className="product-verdict">
        <div>
          <p className="section-label">
            Our conclusion
          </p>

          <h2>HikBasket verdict</h2>

          <p>
            The {product.name} can be a useful choice for
            people looking for a product in the{" "}
            {product.category.toLowerCase()} category.
            Consider its advantages, limitations, current
            price and your personal requirements before
            purchasing.
          </p>
        </div>

        <div className="verdict-rating">
          <strong>{product.rating}</strong>
          <span>out of 5</span>

          <RatingStars rating={product.rating} />
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="page-section">
          <div className="section-header">
            <div>
              <p className="section-label">
                You may also like
              </p>

              <h2>Related Products</h2>

              <p>
                Explore more products from the same
                category.
              </p>
            </div>

            <Link
              to={`/category/${product.categorySlug}`}
              className="text-link"
            >
              View category
            </Link>
          </div>

          <div className="product-grid">
            {relatedProducts.map(
              (relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                />
              )
            )}
          </div>
        </section>
      )}

      <Reviews productId={product.id} />
    </main>
  );
}

function normalizeProduct(product) {
  return {
    ...product,
    id: product.id || product._id,
    price: Number(product.price) || 0,
    oldPrice: Number(product.oldPrice) || 0,
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || 0,
  };
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeSpecifications(specifications) {
  if (!specifications) {
    return [];
  }

  if (Array.isArray(specifications)) {
    return specifications
      .map((specification) => {
        if (typeof specification === "string") {
          return {
            name: "Specification",
            value: specification,
          };
        }

        if (
          specification &&
          typeof specification === "object"
        ) {
          return {
            name:
              specification.name ||
              specification.key ||
              specification.label ||
              "Specification",

            value:
              specification.value ||
              specification.description ||
              "",
          };
        }

        return null;
      })
      .filter(
        (specification) =>
          specification && specification.value
      );
  }

  if (typeof specifications === "object") {
    return Object.entries(specifications).map(
      ([name, value]) => ({
        name,
        value,
      })
    );
  }

  return [];
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatSpecificationName(name) {
  return String(name)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

export default ProductDetails;