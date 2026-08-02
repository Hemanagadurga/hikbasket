import {
  ArrowRight,
  BadgePercent,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";

import api from "../services/api";

function Home() {
  const navigate = useNavigate();

  // ======================================
  // STATES
  // ======================================

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [guides, setGuides] = useState([]);
  const [deals, setDeals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [dealsLoading, setDealsLoading] = useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  // Show only 3 guides on Home
  const homeGuides = guides.slice(0, 3);

  // ======================================
  // LOAD CATEGORIES + GUIDES
  // ======================================

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [
          categoriesResponse,
          guidesResponse,
        ] = await Promise.all([
          api.get("/categories"),
          api.get("/guides"),
        ]);

        const categoryData = Array.isArray(
          categoriesResponse.data
        )
          ? categoriesResponse.data
          : categoriesResponse.data.categories || [];

        const guideData = Array.isArray(
          guidesResponse.data
        )
          ? guidesResponse.data
          : guidesResponse.data.guides || [];

        setCategories(
          categoryData.filter(
            (category) =>
              category.active !== false
          )
        );

        setGuides(guideData);
      } catch (error) {
        console.error(
          "Unable to load homepage categories/guides:",
          error
        );
      }
    };

    fetchHomeData();
  }, []);

  // ======================================
  // LOAD PRODUCTS
  // ======================================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response =
          await api.get("/products");

        const productData = Array.isArray(
          response.data
        )
          ? response.data
          : response.data.products || [];

        setProducts(productData);
      } catch (error) {
        console.error(
          "Failed to fetch homepage products:",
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

  // ======================================
  // LOAD ACTIVE DEALS
  // ======================================

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        setDealsLoading(true);

        const response =
          await api.get("/deals/active");

        const dealData = Array.isArray(
          response.data
        )
          ? response.data
          : response.data.deals || [];

        setDeals(dealData);
      } catch (error) {
        console.error(
          "Unable to load active deals:",
          error
        );

        setDeals([]);
      } finally {
        setDealsLoading(false);
      }
    };

    fetchDeals();
  }, []);

  // ======================================
  // FEATURED PRODUCTS
  // ======================================

  const featuredProducts = products
    .filter(
      (product) => product.featured
    )
    .slice(0, 4);

  // ======================================
  // SEARCH
  // ======================================

  const handleSearch = (searchText) => {
    const value = searchText?.trim();

    if (!value) {
      return;
    }

    navigate(
      `/search?q=${encodeURIComponent(
        value
      )}`
    );
  };

  // ======================================
  // UI
  // ======================================

  return (
    <main className="homepage">
      {/* ==================================
          HERO
      ================================== */}

      <section className="homepage-hero">
        <div className="homepage-hero-content">
          <h1>
            Choose better products
            <br />
            with confidence.
          </h1>

          <p>
            Smart reviews. Real comparisons.
            Better choices for everyone.
          </p>

          <SearchBar
            placeholder="Search laptops, keyboards, toys..."
            onSearch={handleSearch}
          />

          <Link
            to="/categories"
            className="homepage-explore-button"
          >
            Explore Now
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="homepage-hero-image">
          <img
            src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=90"
            alt="Modern home office workspace"
          />
        </div>
      </section>

      {/* ==================================
          POPULAR CATEGORIES
      ================================== */}

      <section className="homepage-section">
        <div className="homepage-section-header">
          <h2>
            Popular Categories
          </h2>

          <Link to="/categories">
            View all
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="homepage-category-grid">
            {categories
              .slice(0, 4)
              .map((category) => (
                <Link
                  key={category._id}
                  to={`/category/${category.slug}`}
                  className="homepage-category-card"
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="category-card-image"
                    />
                  ) : (
                    <div className="category-card-image category-placeholder">
                      No Image
                    </div>
                  )}

                  <div className="category-card-content">
                    <div className="category-card-title">
                      <h3>
                        {category.name}
                      </h3>
                    </div>

                    <p>
                      {category.description ||
                        "Explore products in this category"}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        ) : (
          <div className="homepage-products-message">
            No categories found.
          </div>
        )}
      </section>

      {/* ==================================
          ACTIVE DEALS
      ================================== */}

      {!dealsLoading &&
        deals.length > 0 && (
          <section className="homepage-section homepage-deals-section">
            <div className="homepage-section-header">
              <div>
                <p className="homepage-deals-label">
                  LIMITED TIME
                </p>

                <h2>
                  Today's Deals
                </h2>
              </div>
            </div>

            <div className="homepage-deals-grid">
              {deals
                .slice(0, 4)
                .map((deal) => {
                  const product =
                    deal.productId;

                  if (!product) {
                    return null;
                  }

                  return (
                    <article
                      key={deal._id}
                      className="homepage-deal-card"
                    >
                      <div className="homepage-deal-image-area">
                        <span className="homepage-deal-badge">
                          <BadgePercent
                            size={15}
                          />

                          {deal.discountType ===
                          "percentage"
                            ? `${deal.discountValue}% OFF`
                            : `₹${Number(
                                deal.discountValue
                              ).toLocaleString(
                                "en-IN"
                              )} OFF`}
                        </span>

                        <Link
                          to={`/product/${product.slug}`}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                          />
                        </Link>
                      </div>

                      <div className="homepage-deal-content">
                        <p className="homepage-deal-title">
                          {deal.title}
                        </p>

                        <Link
                          to={`/product/${product.slug}`}
                          className="homepage-deal-product-name"
                        >
                          {product.name}
                        </Link>

                        <div className="homepage-deal-prices">
                          <strong>
                            ₹
                            {Number(
                              deal.salePrice
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                          <span>
                            ₹
                            {Number(
                              product.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                        </div>

                        <p className="homepage-deal-expiry">
                          Offer ends{" "}
                          {new Date(
                            deal.endDate
                          ).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>

                        <Link
                          to={`/product/${product.slug}`}
                          className="homepage-deal-view-button"
                        >
                          View Deal
                          <ArrowRight
                            size={16}
                          />
                        </Link>
                      </div>
                    </article>
                  );
                })}
            </div>
          </section>
        )}

      {/* ==================================
          FEATURED PRODUCTS
      ================================== */}

      <section className="homepage-section">
        <div className="homepage-section-header">
          <h2>
            Featured Products
          </h2>

          <Link to="/categories">
            View all
          </Link>
        </div>

        {loading && (
          <div className="homepage-products-message">
            Loading products...
          </div>
        )}

        {!loading &&
          errorMessage && (
            <div className="homepage-products-message">
              {errorMessage}
            </div>
          )}

        {!loading &&
          !errorMessage &&
          featuredProducts.length > 0 && (
            <div className="homepage-product-grid">
              {featuredProducts.map(
                (product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                  />
                )
              )}
            </div>
          )}

        {!loading &&
          !errorMessage &&
          featuredProducts.length === 0 && (
            <div className="homepage-products-message">
              No featured products found.
            </div>
          )}
      </section>

      {/* ==================================
          BUYING GUIDES
      ================================== */}

      <section className="homepage-section homepage-guide-section">
        <div className="homepage-section-header">
          <h2>
            Buying Guides
          </h2>

          <Link to="/guides">
            View all
          </Link>
        </div>

        {homeGuides.length > 0 ? (
          <div className="homepage-guide-grid">
            {homeGuides.map(
              (guide) => (
                <Link
                  to={`/guides/${guide.slug}`}
                  className="homepage-guide-card"
                  key={guide._id}
                >
                  <img
                    src={guide.image}
                    alt={guide.title}
                  />

                  <div>
                    <h3>
                      {guide.title}
                    </h3>

                    <p>
                      {guide.readTime}
                    </p>
                  </div>
                </Link>
              )
            )}
          </div>
        ) : (
          <div className="homepage-products-message">
            No buying guides found.
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;