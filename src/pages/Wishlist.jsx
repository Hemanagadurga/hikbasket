import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import "../styles/wishlist.css";

function Wishlist() {
  const {
    wishlist,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  const getProductId = (product) => {
    return product?._id || product?.id;
  };

  if (wishlist.length === 0) {
    return (
      <section className="wishlist-page">
        <h1>My Wishlist ❤️</h1>

        <div className="wishlist-empty">
          <h2>Your wishlist is empty.</h2>

          <p>
            Save products you like and come back to them later.
          </p>

          <Link
            to="/categories"
            className="wishlist-home-btn"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="wishlist-page">
      <div className="wishlist-header">
        <div>
          <h1>My Wishlist ❤️</h1>

          <p>
            {wishlist.length}{" "}
            {wishlist.length === 1
              ? "product"
              : "products"}{" "}
            saved
          </p>
        </div>

        <button
          type="button"
          className="wishlist-clear-btn"
          onClick={clearWishlist}
        >
          Clear Wishlist
        </button>
      </div>

      <div className="wishlist-grid">
        {wishlist.map((product) => {
          const productId = getProductId(product);

          return (
            <div
              key={productId}
              className="wishlist-card"
            >
              <Link to={`/product/${product.slug}`}>
                <img
                  src={product.image}
                  alt={product.name}
                />
              </Link>

              <p className="wishlist-category">
                {product.category}
              </p>

              <h3>{product.name}</h3>

              <p className="wishlist-brand">
                {product.brand}
              </p>

              <p className="wishlist-rating">
                ⭐ {Number(product.rating || 0)}
                {" "}
                ({Number(product.reviews || 0)})
              </p>

              <p className="wishlist-price">
                ₹
                {Number(
                  product.price || 0
                ).toLocaleString("en-IN")}
              </p>

              <div className="wishlist-buttons">
                <Link
                  to={`/product/${product.slug}`}
                >
                  View
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    removeFromWishlist(productId)
                  }
                >
                  <Trash2 size={18} />
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Wishlist;