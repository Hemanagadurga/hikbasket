import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import ImageUpload from "../components/ImageUpload";

import "../styles/admin-edit-product.css";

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

function AdminEditProduct() {
  const navigate = useNavigate();
  const { productId } = useParams();

  const [formData, setFormData] =
    useState(initialFormData);

  const [productName, setProductName] =
    useState("");

  const [categories, setCategories] =
    useState([]);

  const [categoriesLoading, setCategoriesLoading] =
    useState(true);
const [brands, setBrands] = useState([]);
const [brandsLoading, setBrandsLoading] = useState(true);
  const [loading, setLoading] =
    useState(true);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  // =========================================
  // LOAD PRODUCT
  // =========================================

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await api.get(
          `/products/${productId}`
        );

        const product = response.data.product;

        if (!product) {
          throw new Error(
            "Product not found"
          );
        }

        setProductName(
          product.name || ""
        );

        setFormData({
          name: product.name || "",
          slug: product.slug || "",
          brand: product.brand || "",
          category:
            product.category || "",
          categorySlug:
            product.categorySlug || "",
          price:
            product.price ?? "",
          oldPrice:
            product.oldPrice ?? "",
          rating:
            product.rating ?? "",
          reviews:
            product.reviews ?? "",
          stock:
            product.stock || "",
          image:
            product.image || "",
          shortDescription:
            product.shortDescription || "",
          description:
            product.description || "",

          bestFor: Array.isArray(
            product.bestFor
          )
            ? product.bestFor.join(", ")
            : product.bestFor || "",

          amazonLink:
            product.amazonLink || "",

          flipkartLink:
            product.flipkartLink || "",

          featured: Boolean(
            product.featured
          ),
        });
      } catch (error) {
        console.error(
          "Unable to fetch product:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    } else {
      setLoading(false);
      setErrorMessage(
        "Product ID is missing."
      );
    }
  }, [productId]);

  // =========================================
  // LOAD CATEGORIES
  // =========================================

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);

        const response =
          await api.get("/categories");

        const categoryData =
          Array.isArray(response.data)
            ? response.data
            : response.data.categories ||
              [];

        setCategories(
          categoryData.filter(
            (category) =>
              category.active !== false
          )
        );
      } catch (error) {
        console.error(
          "Unable to load categories:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load categories."
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);
// =========================================
// LOAD BRANDS
// =========================================

useEffect(() => {
  const fetchBrands = async () => {
    try {
      setBrandsLoading(true);

      const response = await api.get("/brands");

      const brandData = Array.isArray(response.data)
        ? response.data
        : response.data.brands || [];

      setBrands(
        brandData.filter(
          (brand) => brand.active !== false
        )
      );
    } catch (error) {
      console.error(
        "Unable to load brands:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load brands."
      );
    } finally {
      setBrandsLoading(false);
    }
  };

  fetchBrands();
}, []);
  // =========================================
  // NORMAL INPUT CHANGE
  // =========================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((currentData) => ({
      ...currentData,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  };

  // =========================================
  // CATEGORY CHANGE
  // =========================================

  const handleCategoryChange = (
    event
  ) => {
    const selectedCategoryId =
      event.target.value;

    const selectedCategory =
      categories.find(
        (category) =>
          category._id ===
          selectedCategoryId
      );

    if (!selectedCategory) {
      setFormData(
        (currentData) => ({
          ...currentData,
          category: "",
          categorySlug: "",
        })
      );

      return;
    }

    setFormData(
      (currentData) => ({
        ...currentData,

        category:
          selectedCategory.name,

        categorySlug:
          selectedCategory.slug,
      })
    );

    setSuccessMessage("");
    setErrorMessage("");
  };

  // =========================================
  // SUBMIT UPDATE
  // =========================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    if (!formData.category) {
      setErrorMessage(
        "Please select a category."
      );

      return;
    }

    if (!formData.image) {
      setErrorMessage(
        "Please upload a product image."
      );

      return;
    }

    try {
      setIsSubmitting(true);

      setSuccessMessage("");
      setErrorMessage("");

      const productData = {
        ...formData,

        price: Number(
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

        featured: Boolean(
          formData.featured
        ),
      };

      await api.put(
        `/products/${productId}`,
        productData
      );

      setSuccessMessage(
        "Product updated successfully."
      );

      setTimeout(() => {
        navigate(
          "/admin/products"
        );
      }, 1000);
    } catch (error) {
      console.error(
        "Unable to update product:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to update the product. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <main className="admin-edit-product-page">
        <div className="edit-product-loading">
          Loading product...
        </div>
      </main>
    );
  }

  // =========================================
  // PRODUCT NOT FOUND
  // =========================================

  if (
    errorMessage &&
    !productName
  ) {
    return (
      <main className="admin-edit-product-page">
        <div className="edit-product-not-found">
          <h1>
            Unable to Load Product
          </h1>

          <p>
            {errorMessage}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
          >
            Back to Products
          </button>
        </div>
      </main>
    );
  }

  // =========================================
  // UI
  // =========================================

  return (
    <main className="admin-edit-product-page">
      <div className="admin-edit-product-container">

        {/* HEADER */}

        <div className="edit-product-header">
          <button
            type="button"
            className="edit-product-back-button"
            onClick={() =>
              navigate(
                "/admin/products"
              )
            }
            disabled={
              isSubmitting
            }
          >
            <ArrowLeft size={18} />

            Back to Products
          </button>

          <h1>
            Edit Product
          </h1>

          <p>
            Update the product
            details for{" "}
            <strong>
              {productName}
            </strong>
            .
          </p>
        </div>

        <form
          className="edit-product-form"
          onSubmit={
            handleSubmit
          }
        >

          {/* =================================
              BASIC INFORMATION
          ================================= */}

          <section className="edit-form-section">
            <div className="edit-form-section-heading">
              <h2>
                Basic Information
              </h2>

              <p>
                Update the main
                product details.
              </p>
            </div>

            <div className="edit-form-grid">

              {/* PRODUCT NAME */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="name"
                >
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
                  required
                />
              </div>

              {/* SLUG */}

              <div className="edit-form-group">
                <label
                  htmlFor="slug"
                >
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
                  required
                />
              </div>

              {/* BRAND */}

              <div className="edit-form-group">
  <label htmlFor="brand">
    Brand
  </label>

  <select
    id="brand"
    name="brand"
    value={formData.brand}
    onChange={handleChange}
    disabled={brandsLoading}
    required
  >
    <option value="">
      {brandsLoading
        ? "Loading brands..."
        : "Select brand"}
    </option>

    {brands.map((brand) => (
      <option
        key={brand._id}
        value={brand.name}
      >
        {brand.name}
      </option>
    ))}
  </select>
</div>

              {/* CATEGORY */}

              <div className="edit-form-group">
                <label
                  htmlFor="category"
                >
                  Category
                </label>

                <select
                  id="category"
                  value={
                    categories.find(
                      (
                        category
                      ) =>
                        category.name ===
                        formData.category
                    )?._id || ""
                  }
                  onChange={
                    handleCategoryChange
                  }
                  disabled={
                    categoriesLoading
                  }
                  required
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select category"}
                  </option>

                  {categories.map(
                    (
                      category
                    ) => (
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
                </select>
              </div>

              {/* CATEGORY SLUG */}

              <div className="edit-form-group">
                <label
                  htmlFor="categorySlug"
                >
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
                  required
                />
              </div>
            </div>
          </section>

          {/* =================================
              PRICE AND RATING
          ================================= */}

          <section className="edit-form-section">
            <div className="edit-form-section-heading">
              <h2>
                Price and Rating
              </h2>

              <p>
                Update price, rating
                and availability.
              </p>
            </div>

            <div className="edit-form-grid">

              <div className="edit-form-group">
                <label
                  htmlFor="price"
                >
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
                  required
                />
              </div>

              <div className="edit-form-group">
                <label
                  htmlFor="oldPrice"
                >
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
                />
              </div>

              <div className="edit-form-group">
                <label
                  htmlFor="rating"
                >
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
                  required
                />
              </div>

              <div className="edit-form-group">
                <label
                  htmlFor="reviews"
                >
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
                />
              </div>

              <div className="edit-form-group">
                <label
                  htmlFor="stock"
                >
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
                    Select stock
                    status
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

          {/* =================================
              PRODUCT CONTENT
          ================================= */}

          <section className="edit-form-section">
            <div className="edit-form-section-heading">
              <h2>
                Product Content
              </h2>

              <p>
                Update the product
                image and descriptions.
              </p>
            </div>

            <div className="edit-form-grid">

              {/* IMAGE */}

              <div className="edit-form-group edit-form-group-full">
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
              </div>

              {/* SHORT DESCRIPTION */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="shortDescription"
                >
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
                  required
                />
              </div>

              {/* FULL DESCRIPTION */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="description"
                >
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
                  required
                />
              </div>

              {/* BEST FOR */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="bestFor"
                >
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
                />
              </div>
            </div>
          </section>

          {/* =================================
              AFFILIATE LINKS
          ================================= */}

          <section className="edit-form-section">
            <div className="edit-form-section-heading">
              <h2>
                Affiliate Links
              </h2>

              <p>
                Update the supported
                shopping links.
              </p>
            </div>

            <div className="edit-form-grid">

              {/* AMAZON */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="amazonLink"
                >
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
                />
              </div>

              {/* FLIPKART */}

              <div className="edit-form-group edit-form-group-full">
                <label
                  htmlFor="flipkartLink"
                >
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
                />
              </div>

              {/* FEATURED */}

              <label className="edit-featured-checkbox">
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

          {/* =================================
              MESSAGES
          ================================= */}

          {successMessage && (
            <div className="edit-form-message">
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="edit-form-message">
              {errorMessage}
            </div>
          )}

          {/* =================================
              ACTION BUTTONS
          ================================= */}

          <div className="edit-form-actions">
            <button
              type="button"
              className="edit-cancel-button"
              onClick={() =>
                navigate(
                  "/admin/products"
                )
              }
              disabled={
                isSubmitting
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-save-button"
              disabled={
                isSubmitting
              }
            >
              <Save size={18} />

              {isSubmitting
                ? "Updating..."
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default AdminEditProduct;