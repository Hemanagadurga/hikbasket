import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import categories from "../data/categories";
import api from "../services/api";

function CategoryProducts() {
  const { categorySlug } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [sortOption, setSortOption] = useState("recommended");

  const category = categories.find(
    (item) => item.slug === categorySlug
  );

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await api.get("/products");

        const productData = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        setProducts(productData);
      } catch (error) {
        console.error(
          "Unable to load category products:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load products."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categoryProducts = useMemo(() => {
    const filteredProducts = products.filter(
      (product) =>
        product.categorySlug === categorySlug
    );

    const sortedProducts = [...filteredProducts];

    if (sortOption === "price-low") {
      sortedProducts.sort(
        (a, b) =>
          Number(a.price || 0) -
          Number(b.price || 0)
      );
    }

    if (sortOption === "price-high") {
      sortedProducts.sort(
        (a, b) =>
          Number(b.price || 0) -
          Number(a.price || 0)
      );
    }

    if (sortOption === "rating") {
      sortedProducts.sort(
        (a, b) =>
          Number(b.rating || 0) -
          Number(a.rating || 0)
      );
    }

    return sortedProducts;
  }, [products, categorySlug, sortOption]);

  if (!category) {
    return (
      <main className="empty-page">
        <h1>Category not found</h1>

        <p>
          The category you requested does not exist.
        </p>

        <Link
          to="/categories"
          className="primary-button"
        >
          View categories
        </Link>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="page-container">
        <p>Loading products...</p>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="page-container">
        <div className="empty-results">
          <h2>Unable to load products</h2>
          <p>{errorMessage}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <section className="category-banner">
        <div>
          <p className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>

            <Link to="/categories">
              Categories
            </Link>

            <span>/</span>
            {category.name}
          </p>

          <p className="section-label">
            Category
          </p>

          <h1>{category.name}</h1>

          <p>{category.description}</p>
        </div>

        <div className="category-banner-icon">
          {category.icon}
        </div>
      </section>

      <section className="page-section">
        <div className="section-header">
          <div>
            <h2>
              {category.name} Products
            </h2>

            <p>
              {categoryProducts.length}{" "}
              {categoryProducts.length === 1
                ? "product"
                : "products"}{" "}
              found.
            </p>
          </div>

          <select
            aria-label="Sort products"
            value={sortOption}
            onChange={(event) =>
              setSortOption(event.target.value)
            }
          >
            <option value="recommended">
              Sort by: Recommended
            </option>

            <option value="price-low">
              Price: Low to High
            </option>

            <option value="price-high">
              Price: High to Low
            </option>

            <option value="rating">
              Highest Rating
            </option>
          </select>
        </div>

        {categoryProducts.length > 0 ? (
          <div className="product-grid">
            {categoryProducts.map(
              (product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              )
            )}
          </div>
        ) : (
          <div className="empty-results">
            <h2>
              No products are available yet.
            </h2>

            <p>
              More recommendations will be added
              soon.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default CategoryProducts;