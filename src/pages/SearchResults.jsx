import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import FilterSidebar from "../components/FilterSidebar";
import ProductCard from "../components/ProductCard";
import api from "../services/api";
import "../styles/search-results.css";
function SearchResults() {
  const [searchParams] = useSearchParams();

  const searchQuery = searchParams.get("q")?.trim() || "";

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [minimumRating, setMinimumRating] = useState(0);
  const [sortOption, setSortOption] =
    useState("relevance");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        let response;

        if (searchQuery) {
          response = await api.get("/products/search", {
            params: {
              q: searchQuery,
            },
          });
        } else {
          response = await api.get("/products");
        }

        const receivedProducts = Array.isArray(
          response.data
        )
          ? response.data
          : response.data.products || [];

        const normalizedProducts =
          receivedProducts.map((product) => ({
            ...product,
            price: Number(product.price || 0),
            oldPrice: Number(product.oldPrice || 0),
            rating: Number(product.rating || 0),
            reviews: Number(product.reviews || 0),
          }));

        setProducts(normalizedProducts);
      } catch (requestError) {
        console.error(
          "Unable to load search results:",
          requestError
        );

        setError(
          requestError.response?.data?.message ||
            "Unable to load search results."
        );

        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery]);

  const categoryOptions = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch =
      searchQuery.toLowerCase();

    let results = products.filter((product) => {
      const productCategory =
        product.category?.toLowerCase() || "";

      const selectedCategoryValue =
        selectedCategory.toLowerCase();

      const matchesCategory =
        selectedCategory === "All" ||
        productCategory === selectedCategoryValue;

      const matchesRating =
        Number(product.rating || 0) >=
        Number(minimumRating);

      return matchesCategory && matchesRating;
    });

    if (sortOption === "price-low") {
      results = [...results].sort(
        (firstProduct, secondProduct) =>
          firstProduct.price - secondProduct.price
      );
    }

    if (sortOption === "price-high") {
      results = [...results].sort(
        (firstProduct, secondProduct) =>
          secondProduct.price - firstProduct.price
      );
    }

    if (sortOption === "rating") {
      results = [...results].sort(
        (firstProduct, secondProduct) =>
          secondProduct.rating - firstProduct.rating
      );
    }

    if (
      sortOption === "relevance" &&
      normalizedSearch
    ) {
      results = [...results].sort(
        (firstProduct, secondProduct) => {
          const firstName =
            firstProduct.name?.toLowerCase() || "";

          const secondName =
            secondProduct.name?.toLowerCase() || "";

          const firstStartsWith =
            firstName.startsWith(normalizedSearch);

          const secondStartsWith =
            secondName.startsWith(normalizedSearch);

          if (
            firstStartsWith &&
            !secondStartsWith
          ) {
            return -1;
          }

          if (
            !firstStartsWith &&
            secondStartsWith
          ) {
            return 1;
          }

          return 0;
        }
      );
    }

    return results;
  }, [
    products,
    searchQuery,
    selectedCategory,
    minimumRating,
    sortOption,
  ]);

  if (loading) {
    return (
      <main className="empty-page">
        <h1>Searching products...</h1>

        <p>
          Please wait while we load the results.
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="empty-page">
        <h1>Unable to load products</h1>

        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="page-container">
      <section className="search-results-heading">
        <p className="section-label">
          Search results
        </p>

        <h1>
          {searchQuery
            ? `Results for “${searchQuery}”`
            : "All products"}
        </h1>

        <p>
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1
            ? "product"
            : "products"}{" "}
          found.
        </p>
      </section>

      <section className="product-list-layout">
        <FilterSidebar
          categories={categoryOptions}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          minimumRating={minimumRating}
          onRatingChange={(rating) =>
            setMinimumRating(Number(rating))
          }
        />

        <div className="product-results">
          <div className="product-results-toolbar">
            <p>
              Showing{" "}
              <strong>
                {filteredProducts.length}
              </strong>{" "}
              {filteredProducts.length === 1
                ? "product"
                : "products"}
            </p>

            <select
              value={sortOption}
              aria-label="Sort search results"
              onChange={(event) =>
                setSortOption(event.target.value)
              }
            >
              <option value="relevance">
                Sort by: Relevance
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

          {filteredProducts.length > 0 ? (
            <div className="product-grid product-grid-three">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <h2>No matching products found</h2>

              <p>
                Try another search word or change
                the filters.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default SearchResults;