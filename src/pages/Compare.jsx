import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext";
import "../styles/compare.css";

function Compare() {
  const {
    compareItems,
    removeFromCompare,
    clearCompare,
  } = useCompare();

  const getProductId = (product) => {
    return product?._id || product?.id;
  };

  if (compareItems.length === 0) {
    return (
      <section className="compare-page">
        <h1>Compare Products</h1>

        <p>No products selected.</p>

        <Link to="/categories">
          Browse Products
        </Link>
      </section>
    );
  }

  return (
    <section className="compare-page">
      <div className="compare-page-header">
        <div>
          <h1>Compare Products</h1>

          <p>
            Compare price, rating, brand, stock and other
            important details.
          </p>
        </div>

        {compareItems.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="compare-clear-button"
          >
            Clear Compare
          </button>
        )}
      </div>

      <div className="compare-grid">
        {compareItems.map((product) => {
          const productId = getProductId(product);

          return (
            <div
              className="compare-card"
              key={productId}
            >
              <img
                src={product.image}
                alt={product.name}
              />

              <h3>{product.name}</h3>

              <div className="compare-details">
                <p>
                  <strong>Price:</strong>{" "}
                  ₹
                  {Number(
                    product.price || 0
                  ).toLocaleString("en-IN")}
                </p>

                <p>
                  <strong>Rating:</strong>{" "}
                  ⭐ {product.rating || 0}
                </p>

                <p>
                  <strong>Brand:</strong>{" "}
                  {product.brand || "N/A"}
                </p>

                <p>
                  <strong>Category:</strong>{" "}
                  {product.category || "N/A"}
                </p>

                <p>
                  <strong>Stock:</strong>{" "}
                  {product.stock || "N/A"}
                </p>

                <p>
                  <strong>Reviews:</strong>{" "}
                  {product.reviews || 0}
                </p>
              </div>

              {product.shortDescription && (
                <p className="compare-description">
                  {product.shortDescription}
                </p>
              )}

              <div className="compare-actions">
                {product.slug && (
                  <Link
                    to={`/product/${product.slug}`}
                    className="compare-view-button"
                  >
                    View Product
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() =>
                    removeFromCompare(productId)
                  }
                  className="compare-remove-button"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {compareItems.length === 1 && (
        <div className="compare-add-more">
          <p>
            Add one more product to compare side by side.
          </p>

          <Link to="/categories">
            Add Another Product
          </Link>
        </div>
      )}
    </section>
  );
}

export default Compare;