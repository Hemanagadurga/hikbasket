import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  Save,
  ExternalLink,
  Plus,
  CheckCircle2,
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
// RESPONSE HELPERS
// ========================================

const extractBrands = (
  response
) => {
  if (
    Array.isArray(
      response?.data
    )
  ) {
    return response.data;
  }

  return (
    response?.data?.brands ||
    []
  );
};

const extractCategories = (
  response
) => {
  if (
    Array.isArray(
      response?.data
    )
  ) {
    return response.data;
  }

  return (
    response?.data
      ?.categories || []
  );
};

// ========================================
// COMPONENT
// ========================================

function AdminAddProduct() {
  const navigate =
    useNavigate();

  // ========================================
  // PRODUCT
  // ========================================

  const [
    formData,
    setFormData,
  ] = useState(
    initialFormData
  );

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  // ========================================
  // BRANDS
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
    addingBrand,
    setAddingBrand,
  ] = useState(false);

  const [
    brandMessage,
    setBrandMessage,
  ] = useState("");

  // ========================================
  // CATEGORIES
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
    addingCategory,
    setAddingCategory,
  ] = useState(false);

  const [
    categoryMessage,
    setCategoryMessage,
  ] = useState("");

  // ========================================
  // LOAD BRANDS
  // ========================================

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
          extractBrands(
            response
          );

        const activeBrands =
          brandData.filter(
            (brand) =>
              brand.active !==
              false
          );

        setBrands(
          activeBrands
        );

        return activeBrands;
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

        return [];
      } finally {
        setBrandsLoading(
          false
        );
      }
    };

  // ========================================
  // LOAD CATEGORIES
  // ========================================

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
          extractCategories(
            response
          );

        const activeCategories =
          categoryData.filter(
            (category) =>
              category.active !==
              false
          );

        setCategories(
          activeCategories
        );

        return activeCategories;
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

        return [];
      } finally {
        setCategoriesLoading(
          false
        );
      }
    };

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    fetchBrands();
    fetchCategories();
  }, []);

  // ========================================
  // NORMAL PRODUCT CHANGE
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
  // BRAND DROPDOWN CHANGE
  // ========================================

  const handleBrandChange = (
    event
  ) => {
    const value =
      event.target.value;

    setBrandSelection(
      value
    );

    setBrandMessage("");
    setMessage("");

    if (
      value ===
      NEW_BRAND_VALUE
    ) {
      setNewBrandName("");

      setFormData(
        (currentData) => ({
          ...currentData,
          brand: "",
        })
      );

      return;
    }

    if (!value) {
      setFormData(
        (currentData) => ({
          ...currentData,
          brand: "",
        })
      );

      return;
    }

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
  // CATEGORY DROPDOWN CHANGE
  // ========================================

  const handleCategoryChange = (
    event
  ) => {
    const value =
      event.target.value;

    setCategorySelection(
      value
    );

    setCategoryMessage("");
    setMessage("");

    if (
      value ===
      NEW_CATEGORY_VALUE
    ) {
      setNewCategoryName("");

      setFormData(
        (currentData) => ({
          ...currentData,

          category: "",
          categorySlug: "",
        })
      );

      return;
    }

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

    const selectedCategory =
      categories.find(
        (category) =>
          category._id ===
          value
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
            selectedCategory
              ?.name
          ),
      })
    );

    setNewCategoryName("");
  };

  // ========================================
  // ADD BRAND IMMEDIATELY
  // ========================================

  const handleAddBrand =
    async () => {
      const brandName =
        newBrandName.trim();

      setBrandMessage("");
      setMessage("");

      if (!brandName) {
        setBrandMessage(
          "Please enter a brand name."
        );

        return;
      }

      // Check local list first
      const duplicate =
        brands.find(
          (brand) =>
            brand.name
              ?.trim()
              .toLowerCase() ===
            brandName.toLowerCase()
        );

      if (duplicate) {
        setBrandSelection(
          duplicate._id
        );

        setFormData(
          (currentData) => ({
            ...currentData,

            brand:
              duplicate.name,
          })
        );

        setNewBrandName(
          ""
        );

        setBrandMessage(
          `"${duplicate.name}" already exists and has been selected.`
        );

        return;
      }

      try {
        setAddingBrand(true);

        await api.post(
          "/brands",
          {
            name: brandName,
            slug:
              createSlug(
                brandName
              ),
            description: "",
            featured: false,
            active: true,
          }
        );

        // Reload from MongoDB
        const updatedBrands =
          await fetchBrands();

        const savedBrand =
          updatedBrands.find(
            (brand) =>
              brand.name
                ?.trim()
                .toLowerCase() ===
              brandName.toLowerCase()
          );

        if (!savedBrand) {
          throw new Error(
            "Brand was created but could not be found after refreshing the list."
          );
        }

        // Select newly created brand
        setBrandSelection(
          savedBrand._id
        );

        setFormData(
          (currentData) => ({
            ...currentData,

            brand:
              savedBrand.name,
          })
        );

        setNewBrandName(
          ""
        );

        setBrandMessage(
          `"${savedBrand.name}" added successfully.`
        );
      } catch (error) {
        console.error(
          "Unable to add brand:",
          error
        );

        setBrandMessage(
          error.response?.data
            ?.message ||
            error.message ||
            "Unable to add brand."
        );
      } finally {
        setAddingBrand(
          false
        );
      }
    };

  // ========================================
  // ADD CATEGORY IMMEDIATELY
  // ========================================

  const handleAddCategory =
    async () => {
      const categoryName =
        newCategoryName.trim();

      setCategoryMessage(
        ""
      );

      setMessage("");

      if (!categoryName) {
        setCategoryMessage(
          "Please enter a category name."
        );

        return;
      }

      const duplicate =
        categories.find(
          (category) =>
            category.name
              ?.trim()
              .toLowerCase() ===
            categoryName.toLowerCase()
        );

      if (duplicate) {
        setCategorySelection(
          duplicate._id
        );

        setFormData(
          (currentData) => ({
            ...currentData,

            category:
              duplicate.name,

            categorySlug:
              duplicate.slug ||
              createSlug(
                duplicate.name
              ),
          })
        );

        setNewCategoryName(
          ""
        );

        setCategoryMessage(
          `"${duplicate.name}" already exists and has been selected.`
        );

        return;
      }

      try {
        setAddingCategory(
          true
        );

        await api.post(
          "/categories",
          {
            name:
              categoryName,

            slug:
              createSlug(
                categoryName
              ),

            description: "",
            image: "",
            featured: false,
            active: true,
          }
        );

        // Reload from MongoDB
        const updatedCategories =
          await fetchCategories();

        const savedCategory =
          updatedCategories.find(
            (category) =>
              category.name
                ?.trim()
                .toLowerCase() ===
              categoryName.toLowerCase()
          );

        if (!savedCategory) {
          throw new Error(
            "Category was created but could not be found after refreshing the list."
          );
        }

        // Select new category
        setCategorySelection(
          savedCategory._id
        );

        setFormData(
          (currentData) => ({
            ...currentData,

            category:
              savedCategory.name,

            categorySlug:
              savedCategory.slug ||
              createSlug(
                savedCategory.name
              ),
          })
        );

        setNewCategoryName(
          ""
        );

        setCategoryMessage(
          `"${savedCategory.name}" added successfully.`
        );
      } catch (error) {
        console.error(
          "Unable to add category:",
          error
        );

        setCategoryMessage(
          error.response?.data
            ?.message ||
            error.message ||
            "Unable to add category."
        );
      } finally {
        setAddingCategory(
          false
        );
      }
    };

  // ========================================
  // SAVE PRODUCT
  // ========================================

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      setMessage("");

      if (!formData.brand) {
        setMessage(
          "Please select or add a brand first."
        );

        return;
      }

      if (
        !formData.category
      ) {
        setMessage(
          "Please select or add a category first."
        );

        return;
      }

      if (!formData.image) {
        setMessage(
          "Please upload a product image."
        );

        return;
      }

      try {
        setIsSubmitting(
          true
        );

        const productData = {
          ...formData,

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

        await api.post(
          "/products",
          productData
        );

        setMessage(
          "Product added successfully."
        );

        setFormData(
          initialFormData
        );

        setBrandSelection(
          ""
        );

        setCategorySelection(
          ""
        );

        setBrandMessage(
          ""
        );

        setCategoryMessage(
          ""
        );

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
  // BUSY STATE
  // ========================================

  const busy =
    isSubmitting ||
    addingBrand ||
    addingCategory;

  // ========================================
  // UI
  // ========================================

  return (
    <main className="admin-add-product-page">
      <div className="admin-add-product-container">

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

                {/* NEW BRAND BOX */}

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

                        setBrandMessage(
                          ""
                        );
                      }}
                      placeholder="Example: KrazyKudy"
                      maxLength={100}
                    />

                    <button
                      type="button"
                      className="inline-add-button"
                      onClick={
                        handleAddBrand
                      }
                      disabled={
                        addingBrand ||
                        !newBrandName.trim()
                      }
                    >
                      <Plus
                        size={16}
                      />

                      {addingBrand
                        ? "Adding Brand..."
                        : "Add Brand"}
                    </button>
                  </div>
                )}

                {brandMessage && (
                  <div className="inline-save-message">
                    <CheckCircle2
                      size={16}
                    />

                    {
                      brandMessage
                    }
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

                {/* NEW CATEGORY BOX */}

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

                        setCategoryMessage(
                          ""
                        );
                      }}
                      placeholder="Example: Women's Kurtis"
                      maxLength={100}
                    />

                    <button
                      type="button"
                      className="inline-add-button"
                      onClick={
                        handleAddCategory
                      }
                      disabled={
                        addingCategory ||
                        !newCategoryName.trim()
                      }
                    >
                      <Plus
                        size={16}
                      />

                      {addingCategory
                        ? "Adding Category..."
                        : "Add Category"}
                    </button>
                  </div>
                )}

                {categoryMessage && (
                  <div className="inline-save-message">
                    <CheckCircle2
                      size={16}
                    />

                    {
                      categoryMessage
                    }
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
                  name="categorySlug"
                  type="text"
                  value={
                    formData.categorySlug
                  }
                  readOnly
                  placeholder="Automatically selected"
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
                Add pricing, rating
                and availability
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
                Add product links from
                supported shopping
                platforms.
              </p>
            </div>

            <div className="form-grid">

              <div className="form-group form-group-full">
                <label htmlFor="amazonLink">
                  Amazon Affiliate Link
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
                  Flipkart Affiliate Link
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

          {message && (
            <div className="form-message">
              {message}
            </div>
          )}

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

              {isSubmitting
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