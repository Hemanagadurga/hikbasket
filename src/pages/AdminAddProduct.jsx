import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  Save,
  ExternalLink,
  Plus,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";
import ImageUpload from "../components/ImageUpload";

import "../styles/admin-add-product.css";

// ========================================
// SPECIAL SELECT VALUES
// ========================================

const NEW_BRAND_VALUE =
  "__add_new_brand__";

const NEW_CATEGORY_VALUE =
  "__add_new_category__";

// ========================================
// INITIAL PRODUCT DATA
// ========================================

const initialFormData = {
  name: "",
  slug: "",
  brand: "",
  category: "",
  categorySlug: "",

  price: "",
  oldPrice: "",
  rating: "",
  reviews: "",

  stock: "",

  image: "",

  shortDescription: "",
  description: "",
  bestFor: "",

  amazonLink: "",
  flipkartLink: "",

  featured: false,
};

// ========================================
// SLUG HELPER
// ========================================

const createSlug = (
  value = ""
) => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// ========================================
// COMPONENT
// ========================================

function AdminAddProduct() {
  const navigate =
    useNavigate();

  // ========================================
  // PRODUCT STATE
  // ========================================

  const [
    formData,
    setFormData,
  ] = useState(
    initialFormData
  );

  // ========================================
  // CATEGORY STATE
  // ========================================

  const [
    categories,
    setCategories,
  ] = useState([]);

  const [
    categoriesLoading,
    setCategoriesLoading,
  ] = useState(true);

  const [
    categorySelection,
    setCategorySelection,
  ] = useState("");

  const [
    newCategoryName,
    setNewCategoryName,
  ] = useState("");

  const [
    creatingCategory,
    setCreatingCategory,
  ] = useState(false);

  // ========================================
  // BRAND STATE
  // ========================================

  const [
    brands,
    setBrands,
  ] = useState([]);

  const [
    brandsLoading,
    setBrandsLoading,
  ] = useState(true);

  const [
    brandSelection,
    setBrandSelection,
  ] = useState("");

  const [
    newBrandName,
    setNewBrandName,
  ] = useState("");

  const [
    creatingBrand,
    setCreatingBrand,
  ] = useState(false);

  // ========================================
  // FORM STATE
  // ========================================

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  // ========================================
  // LOAD CATEGORIES
  // ========================================

  useEffect(() => {
    const fetchCategories =
      async () => {
        try {
          setCategoriesLoading(
            true
          );

          const response =
            await api.get(
              "/categories"
            );

          const categoryData =
            Array.isArray(
              response.data
            )
              ? response.data
              : response.data
                  .categories || [];

          setCategories(
            categoryData.filter(
              (category) =>
                category.active !==
                false
            )
          );
        } catch (error) {
          console.error(
            "Unable to load categories:",
            error
          );

          setMessage(
            error.response?.data
              ?.message ||
              "Unable to load categories."
          );
        } finally {
          setCategoriesLoading(
            false
          );
        }
      };

    fetchCategories();
  }, []);

  // ========================================
  // LOAD BRANDS
  // ========================================

  useEffect(() => {
    const fetchBrands =
      async () => {
        try {
          setBrandsLoading(
            true
          );

          const response =
            await api.get(
              "/brands"
            );

          const brandData =
            Array.isArray(
              response.data
            )
              ? response.data
              : response.data
                  .brands || [];

          setBrands(
            brandData.filter(
              (brand) =>
                brand.active !==
                false
            )
          );
        } catch (error) {
          console.error(
            "Unable to load brands:",
            error
          );

          setMessage(
            error.response?.data
              ?.message ||
              "Unable to load brands."
          );
        } finally {
          setBrandsLoading(
            false
          );
        }
      };

    fetchBrands();
  }, []);

  // ========================================
  // NORMAL PRODUCT FIELD CHANGE
  // ========================================

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData(
      (currentData) => ({
        ...currentData,

        [name]:
          type === "checkbox"
            ? checked
            : value,
      })
    );

    setMessage("");
  };

  // ========================================
  // BRAND DROPDOWN
  // ========================================

  const handleBrandChange = (
    event
  ) => {
    const value =
      event.target.value;

    setBrandSelection(value);

    setMessage("");

    // User selected "Add new brand"
    if (
      value ===
      NEW_BRAND_VALUE
    ) {
      setFormData(
        (currentData) => ({
          ...currentData,
          brand: "",
        })
      );

      return;
    }

    // User selected no brand
    if (!value) {
      setFormData(
        (currentData) => ({
          ...currentData,
          brand: "",
        })
      );

      return;
    }

    // Existing brand selected
    const selectedBrand =
      brands.find(
        (brand) =>
          brand._id === value
      );

    setFormData(
      (currentData) => ({
        ...currentData,

        brand:
          selectedBrand?.name ||
          "",
      })
    );

    setNewBrandName("");
  };

  // ========================================
  // CATEGORY DROPDOWN
  // ========================================

  const handleCategoryChange = (
    event
  ) => {
    const value =
      event.target.value;

    setCategorySelection(
      value
    );

    setMessage("");

    // Add new category
    if (
      value ===
      NEW_CATEGORY_VALUE
    ) {
      setFormData(
        (currentData) => ({
          ...currentData,

          category: "",
          categorySlug: "",
        })
      );

      return;
    }

    // Nothing selected
    if (!value) {
      setFormData(
        (currentData) => ({
          ...currentData,

          category: "",
          categorySlug: "",
        })
      );

      return;
    }

    // Existing category
    const selectedCategory =
      categories.find(
        (category) =>
          category._id === value
      );

    setFormData(
      (currentData) => ({
        ...currentData,

        category:
          selectedCategory?.name ||
          "",

        categorySlug:
          selectedCategory?.slug ||
          createSlug(
            selectedCategory?.name
          ),
      })
    );

    setNewCategoryName("");
  };

  // ========================================
  // NEW CATEGORY SLUG PREVIEW
  // ========================================

  const displayedCategorySlug =
    categorySelection ===
    NEW_CATEGORY_VALUE
      ? createSlug(
          newCategoryName
        )
      : formData.categorySlug;

  // ========================================
  // RESOLVE / CREATE BRAND
  // ========================================

  const resolveBrand =
    async () => {
      // Existing brand selected
      if (
        brandSelection &&
        brandSelection !==
          NEW_BRAND_VALUE
      ) {
        const selectedBrand =
          brands.find(
            (brand) =>
              brand._id ===
              brandSelection
          );

        if (!selectedBrand) {
          throw new Error(
            "Selected brand could not be found."
          );
        }

        return selectedBrand.name;
      }

      // New brand selected
      if (
        brandSelection ===
        NEW_BRAND_VALUE
      ) {
        const brandName =
          newBrandName.trim();

        if (!brandName) {
          throw new Error(
            "Please enter the new brand name."
          );
        }

        // Check if it actually
        // already exists
        const existingBrand =
          brands.find(
            (brand) =>
              brand.name
                ?.trim()
                .toLowerCase() ===
              brandName.toLowerCase()
          );

        if (existingBrand) {
          return existingBrand.name;
        }

        setCreatingBrand(
          true
        );

        try {
          const response =
            await api.post(
              "/brands",
              {
                name:
                  brandName,

                slug:
                  createSlug(
                    brandName
                  ),

                description:
                  "",

                logo: "",

                featured:
                  false,

                active:
                  true,
              }
            );

          const createdBrand =
            response.data
              ?.brand ||
            response.data
              ?.data ||
            response.data;

          if (
            createdBrand?._id
          ) {
            setBrands(
              (currentBrands) => [
                ...currentBrands,
                createdBrand,
              ]
            );
          }

          return (
            createdBrand?.name ||
            brandName
          );
        } finally {
          setCreatingBrand(
            false
          );
        }
      }

      // Brand is optional in Product schema,
      // but your current UI requires one.
      if (
        formData.brand
      ) {
        return formData.brand;
      }

      throw new Error(
        "Please select a brand or add a new brand."
      );
    };

  // ========================================
  // RESOLVE / CREATE CATEGORY
  // ========================================

  const resolveCategory =
    async () => {
      // Existing category
      if (
        categorySelection &&
        categorySelection !==
          NEW_CATEGORY_VALUE
      ) {
        const selectedCategory =
          categories.find(
            (category) =>
              category._id ===
              categorySelection
          );

        if (!selectedCategory) {
          throw new Error(
            "Selected category could not be found."
          );
        }

        return {
          name:
            selectedCategory.name,

          slug:
            selectedCategory.slug ||
            createSlug(
              selectedCategory.name
            ),
        };
      }

      // New category
      if (
        categorySelection ===
        NEW_CATEGORY_VALUE
      ) {
        const categoryName =
          newCategoryName.trim();

        if (!categoryName) {
          throw new Error(
            "Please enter the new category name."
          );
        }

        // Check again for duplicate name
        const existingCategory =
          categories.find(
            (category) =>
              category.name
                ?.trim()
                .toLowerCase() ===
              categoryName.toLowerCase()
          );

        if (
          existingCategory
        ) {
          return {
            name:
              existingCategory.name,

            slug:
              existingCategory.slug ||
              createSlug(
                existingCategory.name
              ),
          };
        }

        const categorySlug =
          createSlug(
            categoryName
          );

        setCreatingCategory(
          true
        );

        try {
          const response =
            await api.post(
              "/categories",
              {
                name:
                  categoryName,

                slug:
                  categorySlug,

                description:
                  "",

                image: "",

                featured:
                  false,

                active:
                  true,
              }
            );

          const createdCategory =
            response.data
              ?.category ||
            response.data
              ?.data ||
            response.data;

          if (
            createdCategory?._id
          ) {
            setCategories(
              (
                currentCategories
              ) => [
                ...currentCategories,
                createdCategory,
              ]
            );
          }

          return {
            name:
              createdCategory
                ?.name ||
              categoryName,

            slug:
              createdCategory
                ?.slug ||
              categorySlug,
          };
        } finally {
          setCreatingCategory(
            false
          );
        }
      }

      throw new Error(
        "Please select a category or add a new category."
      );
    };

  // ========================================
  // SAVE PRODUCT
  // ========================================

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      setMessage("");

      // Product image
      if (!formData.image) {
        setMessage(
          "Please upload a product image."
        );

        return;
      }

      // New brand selected but blank
      if (
        brandSelection ===
          NEW_BRAND_VALUE &&
        !newBrandName.trim()
      ) {
        setMessage(
          "Please enter the new brand name."
        );

        return;
      }

      // New category selected but blank
      if (
        categorySelection ===
          NEW_CATEGORY_VALUE &&
        !newCategoryName.trim()
      ) {
        setMessage(
          "Please enter the new category name."
        );

        return;
      }

      try {
        setIsSubmitting(
          true
        );

        // ========================================
        // 1. BRAND
        // ========================================

        const resolvedBrand =
          await resolveBrand();

        // ========================================
        // 2. CATEGORY
        // ========================================

        const resolvedCategory =
          await resolveCategory();

        // ========================================
        // 3. PRODUCT DATA
        // ========================================

        const productData = {
          ...formData,

          brand:
            resolvedBrand,

          category:
            resolvedCategory.name,

          categorySlug:
            resolvedCategory.slug,

          price:
            Number(
              formData.price
            ),

          oldPrice:
            formData.oldPrice
              ? Number(
                  formData.oldPrice
                )
              : 0,

          rating:
            formData.rating
              ? Number(
                  formData.rating
                )
              : 0,

          reviews:
            formData.reviews
              ? Number(
                  formData.reviews
                )
              : 0,
        };

        // ========================================
        // 4. SAVE PRODUCT
        // ========================================

        await api.post(
          "/products",
          productData
        );

        setMessage(
          "Product added successfully."
        );

        // Reset
        setFormData(
          initialFormData
        );

        setBrandSelection(
          ""
        );

        setCategorySelection(
          ""
        );

        setNewBrandName(
          ""
        );

        setNewCategoryName(
          ""
        );

        // Back to products
        setTimeout(() => {
          navigate(
            "/admin/products"
          );
        }, 1000);
      } catch (error) {
        console.error(
          "Unable to add product:",
          error
        );

        setMessage(
          error.response?.data
            ?.message ||
            error.message ||
            "Unable to add product. Please try again."
        );
      } finally {
        setIsSubmitting(
          false
        );
      }
    };

  // ========================================
  // SAVING STATUS
  // ========================================

  const busy =
    isSubmitting ||
    creatingBrand ||
    creatingCategory;

  // ========================================
  // UI
  // ========================================

  return (
    <main className="admin-add-product-page">
      <div className="admin-add-product-container">

        {/* ========================================
            HEADER
        ======================================== */}

        <div className="add-product-header">
          <div>
            <button
              type="button"
              className="back-button"
              onClick={() =>
                navigate(
                  "/admin/products"
                )
              }
            >
              <ArrowLeft
                size={18}
              />

              Back to Products
            </button>

            <h1>
              Add Product
            </h1>

            <p>
              Add a new affiliate
              product to HikBasket.
            </p>
          </div>
        </div>

        <form
          className="add-product-form"
          onSubmit={
            handleSubmit
          }
        >

          {/* ========================================
              BASIC INFORMATION
          ======================================== */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>
                Basic Information
              </h2>

              <p>
                Enter the main
                product details.
              </p>
            </div>

            <div className="form-grid">

              {/* PRODUCT NAME */}

              <div className="form-group form-group-full">
                <label htmlFor="name">
                  Product Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Example: KrazyKudy Women's Embroidered Kurti"
                  required
                />
              </div>

              {/* PRODUCT SLUG */}

              <div className="form-group">
                <label htmlFor="slug">
                  Product Slug
                </label>

                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={
                    formData.slug
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="krazzykudy-womens-embroidered-kurti"
                  required
                />
              </div>

              {/* ========================================
                  BRAND
              ======================================== */}

              <div className="form-group">

                <div className="inline-field-heading">
                  <label htmlFor="brandSelection">
                    Brand
                  </label>

                  <button
                    type="button"
                    className="manage-field-button"
                    onClick={() =>
                      navigate(
                        "/admin/brands"
                      )
                    }
                  >
                    <ExternalLink
                      size={14}
                    />

                    Manage
                  </button>
                </div>

                <select
                  id="brandSelection"
                  value={
                    brandSelection
                  }
                  onChange={
                    handleBrandChange
                  }
                  required
                  disabled={
                    brandsLoading ||
                    busy
                  }
                >
                  <option value="">
                    {brandsLoading
                      ? "Loading brands..."
                      : "Select brand"}
                  </option>

                  {brands.map(
                    (brand) => (
                      <option
                        key={
                          brand._id
                        }
                        value={
                          brand._id
                        }
                      >
                        {
                          brand.name
                        }
                      </option>
                    )
                  )}

                  <option
                    value={
                      NEW_BRAND_VALUE
                    }
                  >
                    + Add New Brand
                  </option>
                </select>

                {/* NEW BRAND */}

                {brandSelection ===
                  NEW_BRAND_VALUE && (
                  <div className="inline-new-item-box">
                    <div className="inline-new-item-title">
                      <Plus
                        size={17}
                      />

                      New Brand
                    </div>

                    <input
                      type="text"
                      value={
                        newBrandName
                      }
                      onChange={(
                        event
                      ) => {
                        setNewBrandName(
                          event.target
                            .value
                        );

                        setMessage(
                          ""
                        );
                      }}
                      placeholder="Example: KrazyKudy"
                      maxLength={100}
                      autoFocus
                    />

                    <p>
                      This brand will
                      automatically be
                      added to Brand
                      Management when you
                      save this product.
                    </p>
                  </div>
                )}
              </div>

              {/* ========================================
                  CATEGORY
              ======================================== */}

              <div className="form-group">

                <div className="inline-field-heading">
                  <label htmlFor="categorySelection">
                    Category
                  </label>

                  <button
                    type="button"
                    className="manage-field-button"
                    onClick={() =>
                      navigate(
                        "/admin/categories"
                      )
                    }
                  >
                    <ExternalLink
                      size={14}
                    />

                    Manage
                  </button>
                </div>

                <select
                  id="categorySelection"
                  value={
                    categorySelection
                  }
                  onChange={
                    handleCategoryChange
                  }
                  required
                  disabled={
                    categoriesLoading ||
                    busy
                  }
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select category"}
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={
                          category._id
                        }
                        value={
                          category._id
                        }
                      >
                        {
                          category.name
                        }
                      </option>
                    )
                  )}

                  <option
                    value={
                      NEW_CATEGORY_VALUE
                    }
                  >
                    + Add New Category
                  </option>
                </select>

                {/* NEW CATEGORY */}

                {categorySelection ===
                  NEW_CATEGORY_VALUE && (
                  <div className="inline-new-item-box">
                    <div className="inline-new-item-title">
                      <Plus
                        size={17}
                      />

                      New Category
                    </div>

                    <input
                      type="text"
                      value={
                        newCategoryName
                      }
                      onChange={(
                        event
                      ) => {
                        setNewCategoryName(
                          event.target
                            .value
                        );

                        setMessage(
                          ""
                        );
                      }}
                      placeholder="Example: Women's Kurtis"
                      maxLength={100}
                      autoFocus
                    />

                    <p>
                      This category will
                      automatically be
                      added to Category
                      Management when you
                      save this product.
                    </p>
                  </div>
                )}
              </div>

              {/* CATEGORY SLUG */}

              <div className="form-group">
                <label htmlFor="categorySlug">
                  Category Slug
                </label>

                <input
                  id="categorySlug"
                  type="text"
                  value={
                    displayedCategorySlug
                  }
                  readOnly
                  placeholder="Automatically generated"
                />
              </div>

            </div>
          </section>

          {/* ========================================
              PRICE AND RATING
          ======================================== */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>
                Price and Rating
              </h2>

              <p>
                Add pricing,
                rating and
                availability
                details.
              </p>
            </div>

            <div className="form-grid">

              <div className="form-group">
                <label htmlFor="price">
                  Current Price
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  value={
                    formData.price
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="468"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="oldPrice">
                  Old Price
                </label>

                <input
                  id="oldPrice"
                  name="oldPrice"
                  type="number"
                  min="0"
                  value={
                    formData.oldPrice
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="2499"
                />
              </div>

              <div className="form-group">
                <label htmlFor="rating">
                  Rating
                </label>

                <input
                  id="rating"
                  name="rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={
                    formData.rating
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="4.1"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reviews">
                  Number of Reviews
                </label>

                <input
                  id="reviews"
                  name="reviews"
                  type="number"
                  min="0"
                  value={
                    formData.reviews
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="1292"
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock">
                  Stock Status
                </label>

                <select
                  id="stock"
                  name="stock"
                  value={
                    formData.stock
                  }
                  onChange={
                    handleChange
                  }
                  required
                >
                  <option value="">
                    Select stock status
                  </option>

                  <option value="In Stock">
                    In Stock
                  </option>

                  <option value="Limited Stock">
                    Limited Stock
                  </option>

                  <option value="Out of Stock">
                    Out of Stock
                  </option>
                </select>
              </div>

            </div>
          </section>

          {/* ========================================
              PRODUCT CONTENT
          ======================================== */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>
                Product Content
              </h2>

              <p>
                Add the image and
                product descriptions.
              </p>
            </div>

            <div className="form-grid">

              {/* IMAGE */}

              <div className="form-group form-group-full">
                <label>
                  Product Image
                </label>

                <ImageUpload
                  imageUrl={
                    formData.image
                  }
                  onUploadSuccess={(
                    uploadedImageUrl
                  ) => {
                    setFormData(
                      (
                        currentData
                      ) => ({
                        ...currentData,

                        image:
                          uploadedImageUrl,
                      })
                    );

                    setMessage(
                      ""
                    );
                  }}
                />

                <input
                  name="image"
                  type="hidden"
                  value={
                    formData.image
                  }
                  required
                />

                {!formData.image && (
                  <p className="image-required-message">
                    Upload a product
                    image before
                    saving.
                  </p>
                )}
              </div>

              {/* SHORT DESCRIPTION */}

              <div className="form-group form-group-full">
                <label htmlFor="shortDescription">
                  Short Description
                </label>

                <textarea
                  id="shortDescription"
                  name="shortDescription"
                  rows="3"
                  value={
                    formData.shortDescription
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Write a short summary for product cards."
                  required
                />
              </div>

              {/* DESCRIPTION */}

              <div className="form-group form-group-full">
                <label htmlFor="description">
                  Full Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="6"
                  value={
                    formData.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Write the complete product description."
                  required
                />
              </div>

              {/* BEST FOR */}

              <div className="form-group form-group-full">
                <label htmlFor="bestFor">
                  Best For
                </label>

                <input
                  id="bestFor"
                  name="bestFor"
                  type="text"
                  value={
                    formData.bestFor
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Daily wear, college, casual outings"
                />
              </div>

            </div>
          </section>

          {/* ========================================
              AFFILIATE LINKS
          ======================================== */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>
                Affiliate Links
              </h2>

              <p>
                Add product links
                from supported
                shopping platforms.
              </p>
            </div>

            <div className="form-grid">

              <div className="form-group form-group-full">
                <label htmlFor="amazonLink">
                  Amazon Affiliate
                  Link
                </label>

                <input
                  id="amazonLink"
                  name="amazonLink"
                  type="url"
                  value={
                    formData.amazonLink
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="https://link.amazon/..."
                />
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="flipkartLink">
                  Flipkart Affiliate
                  Link
                </label>

                <input
                  id="flipkartLink"
                  name="flipkartLink"
                  type="url"
                  value={
                    formData.flipkartLink
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="https://www.flipkart.com/..."
                />
              </div>

              <label className="featured-checkbox">
                <input
                  name="featured"
                  type="checkbox"
                  checked={
                    formData.featured
                  }
                  onChange={
                    handleChange
                  }
                />

                <span>
                  Show this product
                  as featured
                </span>
              </label>

            </div>
          </section>

          {/* ========================================
              MESSAGE
          ======================================== */}

          {message && (
            <div className="form-message">
              {message}
            </div>
          )}

          {/* ========================================
              ACTIONS
          ======================================== */}

          <div className="form-actions">

            <button
              type="button"
              className="cancel-product-button"
              onClick={() =>
                navigate(
                  "/admin/products"
                )
              }
              disabled={busy}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-product-button"
              disabled={busy}
            >
              <Save
                size={18}
              />

              {creatingBrand
                ? "Creating Brand..."
                : creatingCategory
                  ? "Creating Category..."
                  : isSubmitting
                    ? "Saving..."
                    : "Save Product"}
            </button>

          </div>

        </form>
      </div>
    </main>
  );
}

export default AdminAddProduct;