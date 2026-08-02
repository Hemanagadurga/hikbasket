import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await api.get("/products");

        const productData = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        const featuredProducts = productData.filter(
          (product) => product.featured === true
        );

        setProducts(featuredProducts);
      } catch (error) {
        console.error("Unable to load featured products:", error);

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load featured products."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  if (loading) {
    return (
      <section className="featured-products" id="products">
        <div className="section-heading">
          <p>TOP PICKS</p>
          <h2>Featured Products</h2>
        </div>

        <p>Loading featured products...</p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="featured-products" id="products">
        <div className="section-heading">
          <p>TOP PICKS</p>
          <h2>Featured Products</h2>
        </div>

        <p>{errorMessage}</p>
      </section>
    );
  }

  return (
    <section className="featured-products" id="products">
      <div className="section-heading">
        <p>TOP PICKS</p>
        <h2>Featured Products</h2>
      </div>

      {products.length === 0 ? (
        <p>No featured products available.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <article
              className="product-card"
              key={product._id}
            >
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
              />

              <div className="product-content">
                <p className="product-category">
                  {product.category}
                </p>

                <h3>{product.name}</h3>

                <p className="product-description">
                  {product.shortDescription ||
                    product.description}
                </p>

                <div className="product-information">
                  <strong>
                    ₹{Number(product.price || 0).toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                  <span>
                    ⭐ {product.rating || 0}
                  </span>
                </div>

                <Link
                  to={`/product/${product.slug}`}
                  className="review-button"
                >
                  Read Review
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;