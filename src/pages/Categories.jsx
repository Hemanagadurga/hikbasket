import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  useParams,
} from "react-router-dom";

import FilterSidebar from "../components/FilterSidebar";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";

import api from "../services/api";

import "../styles/categories.css";

// ======================================
// PRICE OPTIONS
// ======================================

const priceOptions = [
  {
    id: "under-500",
    label: "₹0 – ₹500",
    min: 0,
    max: 500,
  },

  {
    id: "500-1500",
    label: "₹500 – ₹1500",
    min: 500,
    max: 1500,
  },

  {
    id: "1500-3000",
    label: "₹1500 – ₹3000",
    min: 1500,
    max: 3000,
  },

  {
    id: "above-3000",
    label: "₹3000+",
    min: 3000,
    max: Infinity,
  },
];

// ======================================
// COMPONENT
// ======================================

function Categories() {
  const {
    categorySlug,
  } = useParams();

  // ======================================
  // PRODUCT DATA
  // ======================================

  const [
    products,
    setProducts,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // ======================================
  // FILTER STATES
  // ======================================

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("All");

  const [
    selectedPrices,
    setSelectedPrices,
  ] = useState([]);

  const [
    selectedBrands,
    setSelectedBrands,
  ] = useState([]);

  const [
    minimumRating,
    setMinimumRating,
  ] = useState(0);

  // ======================================
  // SORT / PAGINATION
  // ======================================

  const [
    sortOption,
    setSortOption,
  ] = useState(
    "popularity"
  );

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  const productsPerPage = 9;

  // ======================================
  // MOBILE FILTER DRAWER
  // ======================================

  const [
    mobileFiltersOpen,
    setMobileFiltersOpen,
  ] = useState(false);

  // Prevent background scrolling
  // while filter drawer is open.

  useEffect(() => {
    if (
      mobileFiltersOpen
    ) {
      document.body.style.overflow =
        "hidden";
    } else {
      document.body.style.overflow =
        "";
    }

    return () => {
      document.body.style.overflow =
        "";
    };
  }, [
    mobileFiltersOpen,
  ]);

  // ======================================
  // LOAD PRODUCTS
  // ======================================

  useEffect(() => {
    const fetchProducts =
      async () => {
        try {
          setLoading(true);

          setErrorMessage(
            ""
          );

          const response =
            await api.get(
              "/products"
            );

          const productData =
            Array.isArray(
              response.data
            )
              ? response.data
              : response.data
                  .products ||
                [];

          setProducts(
            productData
          );
        } catch (error) {
          console.error(
            "Failed to fetch products:",
            error
          );

          setErrorMessage(
            error.response?.data
              ?.message ||
              "Unable to load products."
          );
        } finally {
          setLoading(
            false
          );
        }
      };

    fetchProducts();
  }, []);

  // ======================================
  // BRAND OPTIONS
  // ======================================

  const brands =
    useMemo(() => {
      return [
        ...new Set(
          products
            .map(
              (product) =>
                product.brand
            )
            .filter(
              Boolean
            )
        ),
      ];
    }, [
      products,
    ]);

  // ======================================
  // CATEGORY OPTIONS
  // ======================================

  const categoryOptions =
    useMemo(() => {
      const uniqueCategories =
        [
          ...new Set(
            products
              .map(
                (
                  product
                ) =>
                  product.category
              )
              .filter(
                Boolean
              )
          ),
        ];

      return [
        "All",
        ...uniqueCategories,
      ];
    }, [
      products,
    ]);

  // ======================================
  // READ CATEGORY FROM URL
  // ======================================

  useEffect(() => {
    if (
      !categorySlug
    ) {
      setSelectedCategory(
        "All"
      );

      setCurrentPage(1);

      return;
    }

    const matchingCategory =
      categoryOptions.find(
        (category) => {
          if (
            category ===
            "All"
          ) {
            return false;
          }

          const generatedSlug =
            category
              .toLowerCase()
              .trim()
              .replace(
                /&/g,
                "and"
              )
              .replace(
                /[^a-z0-9]+/g,
                "-"
              )
              .replace(
                /^-+|-+$/g,
                ""
              );

          return (
            generatedSlug ===
            categorySlug
          );
        }
      );

    setSelectedCategory(
      matchingCategory ||
        "All"
    );

    setCurrentPage(1);
  }, [
    categorySlug,
    categoryOptions,
  ]);

  // ======================================
  // FILTER PRODUCTS
  // ======================================

  const filteredProducts =
    useMemo(() => {
      let result =
        products.filter(
          (product) => {
            const productCategory =
              product.category
                ?.toLowerCase() ||
              "";

            const selectedCategoryValue =
              selectedCategory.toLowerCase();

            const matchesCategory =
              selectedCategory ===
                "All" ||
              productCategory ===
                selectedCategoryValue;

            // PRICE

            const matchesPrice =
              selectedPrices.length ===
                0 ||
              selectedPrices.some(
                (
                  priceId
                ) => {
                  const range =
                    priceOptions.find(
                      (
                        option
                      ) =>
                        option.id ===
                        priceId
                    );

                  if (
                    !range
                  ) {
                    return false;
                  }

                  const price =
                    Number(
                      product.price ||
                        0
                    );

                  return (
                    price >=
                      range.min &&
                    price <=
                      range.max
                  );
                }
              );

            // BRAND

            const matchesBrand =
              selectedBrands.length ===
                0 ||
              selectedBrands.includes(
                product.brand
              );

            // RATING

            const matchesRating =
              Number(
                product.rating ||
                  0
              ) >=
              minimumRating;

            return (
              matchesCategory &&
              matchesPrice &&
              matchesBrand &&
              matchesRating
            );
          }
        );

      // ======================================
      // SORTING
      // ======================================

      if (
        sortOption ===
        "price-low"
      ) {
        result = [
          ...result,
        ].sort(
          (a, b) =>
            Number(
              a.price || 0
            ) -
            Number(
              b.price || 0
            )
        );
      }

      if (
        sortOption ===
        "price-high"
      ) {
        result = [
          ...result,
        ].sort(
          (a, b) =>
            Number(
              b.price || 0
            ) -
            Number(
              a.price || 0
            )
        );
      }

      if (
        sortOption ===
        "rating"
      ) {
        result = [
          ...result,
        ].sort(
          (a, b) =>
            Number(
              b.rating || 0
            ) -
            Number(
              a.rating || 0
            )
        );
      }

      if (
        sortOption ===
        "popularity"
      ) {
        result = [
          ...result,
        ].sort(
          (a, b) =>
            Number(
              b.reviews || 0
            ) -
            Number(
              a.reviews || 0
            )
        );
      }

      return result;
    }, [
      products,
      selectedCategory,
      selectedPrices,
      selectedBrands,
      minimumRating,
      sortOption,
    ]);

  // ======================================
  // PAGINATION
  // ======================================

  const totalPages =
    Math.max(
      1,

      Math.ceil(
        filteredProducts.length /
          productsPerPage
      )
    );

  const safeCurrentPage =
    Math.min(
      currentPage,
      totalPages
    );

  const paginatedProducts =
    filteredProducts.slice(
      (safeCurrentPage -
        1) *
        productsPerPage,

      safeCurrentPage *
        productsPerPage
    );

  // ======================================
  // CATEGORY CHANGE
  // ======================================

  const handleCategoryChange =
    (category) => {
      setSelectedCategory(
        category
      );

      setCurrentPage(1);
    };

  // ======================================
  // PRICE CHANGE
  // ======================================

  const handlePriceChange =
    (priceId) => {
      setSelectedPrices(
        (current) =>
          current.includes(
            priceId
          )
            ? current.filter(
                (id) =>
                  id !==
                  priceId
              )
            : [
                ...current,
                priceId,
              ]
      );

      setCurrentPage(1);
    };

  // ======================================
  // BRAND CHANGE
  // ======================================

  const handleBrandChange =
    (brand) => {
      setSelectedBrands(
        (current) =>
          current.includes(
            brand
          )
            ? current.filter(
                (item) =>
                  item !==
                  brand
              )
            : [
                ...current,
                brand,
              ]
      );

      setCurrentPage(1);
    };

  // ======================================
  // RATING CHANGE
  // ======================================

  const handleRatingChange =
    (rating) => {
      setMinimumRating(
        rating
      );

      setCurrentPage(1);
    };

  // ======================================
  // ACTIVE FILTER COUNT
  // ======================================

  const activeFilterCount =
    selectedPrices.length +
    selectedBrands.length +
    (minimumRating > 0
      ? 1
      : 0);

  // ======================================
  // UI
  // ======================================

  return (
    <main className="categories-page">

      {/* ======================================
          HERO / BANNER
      ====================================== */}

      <section className="categories-banner">

        <p className="categories-breadcrumb">
          Home{" "}
          <span>
            ›
          </span>{" "}
          {selectedCategory ===
          "All"
            ? "All Products"
            : selectedCategory}
        </p>

        <h1>
          {selectedCategory ===
          "All"
            ? "All Products"
            : selectedCategory}
        </h1>

        <div className="categories-search-wrapper">
          <SearchBar
            placeholder="Search products..."
          />
        </div>

        <p className="categories-banner-description">
          {selectedCategory ===
          "All"
            ? "Find the best products for your needs"
            : `Explore the best ${selectedCategory} products`}
        </p>

      </section>

      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <section className="categories-layout">

        {/* ======================================
            DESKTOP FILTER SIDEBAR
        ====================================== */}

        <aside className="categories-desktop-filters">

          <FilterSidebar
            categories={
              categoryOptions
            }

            selectedCategory={
              selectedCategory
            }

            onCategoryChange={
              handleCategoryChange
            }

            priceOptions={
              priceOptions
            }

            selectedPrices={
              selectedPrices
            }

            onPriceChange={
              handlePriceChange
            }

            brands={
              brands
            }

            selectedBrands={
              selectedBrands
            }

            onBrandChange={
              handleBrandChange
            }

            minimumRating={
              minimumRating
            }

            onRatingChange={
              handleRatingChange
            }
          />

        </aside>

        {/* ======================================
            PRODUCTS
        ====================================== */}

        <div className="categories-products-area">

          {/* LOADING */}

          {loading ? (
            <div className="categories-empty-state">
              <h2>
                Loading products...
              </h2>
            </div>
          ) : errorMessage ? (
            <div className="categories-empty-state">
              <h2>
                Unable to load
                products
              </h2>

              <p>
                {errorMessage}
              </p>
            </div>
          ) : (
            <>

              {/* ======================================
                  MOBILE / DESKTOP TOOLBAR
              ====================================== */}

              <div className="categories-toolbar">

                <div className="categories-toolbar-left">

                  {/* MOBILE FILTER BUTTON */}

                  <button
                    type="button"
                    className="mobile-filter-button"
                    onClick={() =>
                      setMobileFiltersOpen(
                        true
                      )
                    }
                  >
                    <SlidersHorizontal
                      size={18}
                    />

                    Filters

                    {activeFilterCount >
                      0 && (
                      <span className="mobile-filter-count">
                        {
                          activeFilterCount
                        }
                      </span>
                    )}
                  </button>

                  <p className="categories-result-count">
                    Showing{" "}
                    {
                      paginatedProducts.length
                    }{" "}
                    of{" "}
                    {
                      filteredProducts.length
                    }{" "}
                    products
                  </p>

                </div>

                {/* SORT */}

                <label className="categories-sort-control">

                  <span>
                    Sort by:
                  </span>

                  <select
                    value={
                      sortOption
                    }

                    onChange={(
                      event
                    ) => {
                      setSortOption(
                        event.target
                          .value
                      );

                      setCurrentPage(
                        1
                      );
                    }}
                  >
                    <option value="popularity">
                      Popularity
                    </option>

                    <option value="rating">
                      Highest Rating
                    </option>

                    <option value="price-low">
                      Price: Low to High
                    </option>

                    <option value="price-high">
                      Price: High to Low
                    </option>
                  </select>

                </label>

              </div>

              {/* ======================================
                  PRODUCT GRID
              ====================================== */}

              {paginatedProducts.length >
              0 ? (
                <div className="categories-product-grid">

                  {paginatedProducts.map(
                    (
                      product
                    ) => (
                      <ProductCard
                        key={
                          product._id
                        }

                        product={
                          product
                        }
                      />
                    )
                  )}

                </div>
              ) : (
                <div className="categories-empty-state">

                  <h2>
                    No products found
                  </h2>

                  <p>
                    Try changing the
                    selected filters.
                  </p>

                </div>
              )}

              {/* ======================================
                  PAGINATION
              ====================================== */}

              {totalPages > 1 && (
                <div className="categories-pagination">

                  {/* PREVIOUS */}

                  <button
                    type="button"

                    disabled={
                      safeCurrentPage ===
                      1
                    }

                    onClick={() =>
                      setCurrentPage(
                        (
                          page
                        ) =>
                          Math.max(
                            1,
                            page -
                              1
                          )
                      )
                    }
                  >
                    ‹
                  </button>

                  {/* PAGE NUMBERS */}

                  {Array.from(
                    {
                      length:
                        totalPages,
                    },

                    (
                      _,
                      index
                    ) => {
                      const page =
                        index +
                        1;

                      return (
                        <button
                          type="button"

                          key={
                            page
                          }

                          className={
                            safeCurrentPage ===
                            page
                              ? "active"
                              : ""
                          }

                          onClick={() =>
                            setCurrentPage(
                              page
                            )
                          }
                        >
                          {
                            page
                          }
                        </button>
                      );
                    }
                  )}

                  {/* NEXT */}

                  <button
                    type="button"

                    disabled={
                      safeCurrentPage ===
                      totalPages
                    }

                    onClick={() =>
                      setCurrentPage(
                        (
                          page
                        ) =>
                          Math.min(
                            totalPages,
                            page +
                              1
                          )
                      )
                    }
                  >
                    ›
                  </button>

                </div>
              )}

            </>
          )}

        </div>

      </section>

      {/* ======================================
          MOBILE FILTER OVERLAY
      ====================================== */}

      {mobileFiltersOpen && (
        <div
          className="mobile-filter-overlay"

          onClick={() =>
            setMobileFiltersOpen(
              false
            )
          }
        >

          <div
            className="mobile-filter-drawer"

            onClick={(
              event
            ) =>
              event.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="mobile-filter-header">

              <div>
                <h2>
                  Filters
                </h2>

                <p>
                  Refine your products
                </p>
              </div>

              <button
                type="button"

                className="mobile-filter-close"

                aria-label="Close filters"

                onClick={() =>
                  setMobileFiltersOpen(
                    false
                  )
                }
              >
                <X
                  size={22}
                />
              </button>

            </div>

            {/* FILTER CONTENT */}

            <div className="mobile-filter-content">

              <FilterSidebar
                categories={
                  categoryOptions
                }

                selectedCategory={
                  selectedCategory
                }

                onCategoryChange={
                  handleCategoryChange
                }

                priceOptions={
                  priceOptions
                }

                selectedPrices={
                  selectedPrices
                }

                onPriceChange={
                  handlePriceChange
                }

                brands={
                  brands
                }

                selectedBrands={
                  selectedBrands
                }

                onBrandChange={
                  handleBrandChange
                }

                minimumRating={
                  minimumRating
                }

                onRatingChange={
                  handleRatingChange
                }
              />

            </div>

            {/* SHOW PRODUCTS BUTTON */}

            <div className="mobile-filter-footer">

              <button
                type="button"

                className="mobile-show-products-button"

                onClick={() =>
                  setMobileFiltersOpen(
                    false
                  )
                }
              >
                Show{" "}
                {
                  filteredProducts.length
                }{" "}
                Products
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

export default Categories;