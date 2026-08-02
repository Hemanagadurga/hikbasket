import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import ImageUpload from "../components/ImageUpload";

import "../styles/admin-add-product.css";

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

function AdminAddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState(initialFormData);

  const [categories, setCategories] =
    useState([]);

  const [categoriesLoading, setCategoriesLoading] =
    useState(true);

    const [brands, setBrands] = useState([]);
const [brandsLoading, setBrandsLoading] = useState(true);
  
const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  // Load categories from MongoDB
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);

        const response = await api.get("/categories");

        const categoryData = Array.isArray(
          response.data
        )
          ? response.data
          : response.data.categories || [];

        // Only active categories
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

        setMessage(
          error.response?.data?.message ||
            "Unable to load categories."
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);
  // Load brands from MongoDB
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

      setMessage(
        error.response?.data?.message ||
          "Unable to load brands."
      );
    } finally {
      setBrandsLoading(false);
    }
  };

  fetchBrands();
}, []);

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

    setMessage("");
  };

  // Select category and automatically store categorySlug
  const handleCategoryChange = (event) => {
    const selectedCategoryId =
      event.target.value;

    const selectedCategory =
      categories.find(
        (category) =>
          category._id === selectedCategoryId
      );

    if (!selectedCategory) {
      setFormData((currentData) => ({
        ...currentData,
        category: "",
        categorySlug: "",
      }));

      return;
    }

    setFormData((currentData) => ({
      ...currentData,
      category: selectedCategory.name,
      categorySlug: selectedCategory.slug,
    }));

    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.category) {
      setMessage(
        "Please select a product category."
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
      setIsSubmitting(true);
      setMessage("");

      const productData = {
        ...formData,

        price: Number(formData.price),

        oldPrice: formData.oldPrice
          ? Number(formData.oldPrice)
          : 0,

        rating: formData.rating
          ? Number(formData.rating)
          : 0,

        reviews: formData.reviews
          ? Number(formData.reviews)
          : 0,
      };

      await api.post(
        "/products",
        productData
      );

      setMessage(
        "Product added successfully."
      );

      setFormData(initialFormData);

      setTimeout(() => {
        navigate("/admin/products");
      }, 1000);
    } catch (error) {
      console.error(
        "Unable to add product:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to add product. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-add-product-page">
      <div className="admin-add-product-container">
        <div className="add-product-header">
          <div>
            <button
              type="button"
              className="back-button"
              onClick={() =>
                navigate("/admin/products")
              }
            >
              <ArrowLeft size={18} />
              Back to Products
            </button>

            <h1>Add Product</h1>

            <p>
              Add a new affiliate product to
              HikBasket.
            </p>
          </div>
        </div>

        <form
          className="add-product-form"
          onSubmit={handleSubmit}
        >
          {/* BASIC INFORMATION */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>Basic Information</h2>

              <p>
                Enter the main product details.
              </p>
            </div>

            <div className="form-grid">
              <div className="form-group form-group-full">
                <label htmlFor="name">
                  Product Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Example: Logitech Wireless Mouse"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="slug">
                  Product Slug
                </label>

                <input
                  id="slug"
                  name="slug"
                  type="text"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="logitech-wireless-mouse"
                  required
                />
              </div>

              <div className="form-group">
  <label htmlFor="brand">
    Brand
  </label>

  <select
    id="brand"
    name="brand"
    value={formData.brand}
    onChange={handleChange}
    required
    disabled={brandsLoading}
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

              {/* CATEGORY DROPDOWN */}

              <div className="form-group">
                <label htmlFor="category">
                  Category
                </label>

                <select
                  id="category"
                  value={
                    categories.find(
                      (category) =>
                        category.name ===
                        formData.category
                    )?._id || ""
                  }
                  onChange={
                    handleCategoryChange
                  }
                  required
                  disabled={categoriesLoading}
                >
                  <option value="">
                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select category"}
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={category._id}
                        value={category._id}
                      >
                        {category.name}
                      </option>
                    )
                  )}
                </select>
              </div>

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

          {/* PRICE AND RATING */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>Price and Rating</h2>

              <p>
                Add pricing, rating and
                availability details.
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
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="999"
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
                  onChange={handleChange}
                  placeholder="1499"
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
                  value={formData.rating}
                  onChange={handleChange}
                  placeholder="4.5"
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
                  onChange={handleChange}
                  placeholder="1200"
                />
              </div>

              <div className="form-group">
                <label htmlFor="stock">
                  Stock Status
                </label>

                <select
                  id="stock"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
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

          {/* PRODUCT CONTENT */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>Product Content</h2>

              <p>
                Add the image and product
                descriptions.
              </p>
            </div>

            <div className="form-grid">
              <div className="form-group form-group-full">
                <label>
                  Product Image
                </label>

                <ImageUpload
                  imageUrl={formData.image}
                  onUploadSuccess={(
                    uploadedImageUrl
                  ) => {
                    setFormData(
                      (currentData) => ({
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
                  value={formData.image}
                  required
                />

                {!formData.image && (
                  <p className="image-required-message">
                    Upload a product image
                    before saving.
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
                  onChange={handleChange}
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
                  onChange={handleChange}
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
                  value={formData.bestFor}
                  onChange={handleChange}
                  placeholder="Students, programmers and office users"
                />
              </div>
            </div>
          </section>

          {/* AFFILIATE LINKS */}

          <section className="form-section">
            <div className="form-section-heading">
              <h2>Affiliate Links</h2>

              <p>
                Add product links from
                supported shopping platforms.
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
                  onChange={handleChange}
                  placeholder="https://www.amazon.in/..."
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
                  onChange={handleChange}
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
                  onChange={handleChange}
                />

                <span>
                  Show this product as
                  featured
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
                navigate("/admin/products")
              }
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-product-button"
              disabled={isSubmitting}
            >
              <Save size={18} />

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