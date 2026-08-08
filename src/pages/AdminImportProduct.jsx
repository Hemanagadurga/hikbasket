import { useState } from "react";

import {
  ArrowLeft,
  Link,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Hash,
  Save,
  LoaderCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

// ========================================
// INITIAL PRODUCT FORM
// ========================================

const createEmptyProduct = () => ({
  name: "",
  brand: "",
  category: "",

  price: "",
  oldPrice: "",

  rating: "",
  reviews: "",

  stock: "In Stock",

  image: "",

  shortDescription: "",
  description: "",
  bestFor: "",

  amazonLink: "",

  featured: false,
});

function AdminImportProduct() {
  const navigate = useNavigate();

  // ========================================
  // STATE
  // ========================================

  const [productUrl, setProductUrl] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [importResult, setImportResult] =
    useState(null);

  const [productForm, setProductForm] =
    useState(createEmptyProduct());

  // ========================================
  // IMPORT / DETECT PRODUCT
  // ========================================

  const handleImport = async (event) => {
    event.preventDefault();

    const url = productUrl.trim();

    setErrorMessage("");
    setSuccessMessage("");
    setImportResult(null);

    if (!url) {
      setErrorMessage(
        "Please paste an Amazon product URL."
      );

      return;
    }

    try {
      new URL(url);
    } catch {
      setErrorMessage(
        "Please enter a valid product URL."
      );

      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/products/import/preview",
        {
          url,
        }
      );

      const imported =
        response.data.import;

      setImportResult(imported);

      // Automatically put the imported Amazon URL
      // into the Amazon affiliate link field.
      setProductForm({
        ...createEmptyProduct(),

        amazonLink:
          imported?.sourceUrl || url,
      });
    } catch (error) {
      console.error(
        "Import product error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to analyze this product URL."
      );
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // FORM CHANGE
  // ========================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setProductForm((current) => ({
      ...current,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // ========================================
  // SAVE PRODUCT
  // ========================================

  const handleSaveProduct = async (
    event
  ) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    // ========================================
    // FRONTEND VALIDATION
    // ========================================

    if (!productForm.name.trim()) {
      setErrorMessage(
        "Product name is required."
      );

      return;
    }

    if (!productForm.category.trim()) {
      setErrorMessage(
        "Product category is required."
      );

      return;
    }

    if (
      productForm.price === "" ||
      Number.isNaN(
        Number(productForm.price)
      )
    ) {
      setErrorMessage(
        "Please enter a valid product price."
      );

      return;
    }

    const price =
      Number(productForm.price);

    const oldPrice =
      productForm.oldPrice === ""
        ? 0
        : Number(productForm.oldPrice);

    const rating =
      productForm.rating === ""
        ? 0
        : Number(productForm.rating);

    const reviews =
      productForm.reviews === ""
        ? 0
        : Number(productForm.reviews);

    if (price < 0) {
      setErrorMessage(
        "Product price cannot be negative."
      );

      return;
    }

    if (
      Number.isNaN(oldPrice) ||
      oldPrice < 0
    ) {
      setErrorMessage(
        "Please enter a valid old price."
      );

      return;
    }

    if (
      oldPrice > 0 &&
      oldPrice < price
    ) {
      setErrorMessage(
        "Old price cannot be lower than the current price."
      );

      return;
    }

    if (
      Number.isNaN(rating) ||
      rating < 0 ||
      rating > 5
    ) {
      setErrorMessage(
        "Rating must be between 0 and 5."
      );

      return;
    }

    if (
      Number.isNaN(reviews) ||
      reviews < 0
    ) {
      setErrorMessage(
        "Review count cannot be negative."
      );

      return;
    }

    // ========================================
    // PREPARE DATA FOR EXISTING PRODUCT API
    // ========================================

    const productData = {
      name: productForm.name.trim(),

      brand: productForm.brand.trim(),

      category:
        productForm.category.trim(),

      price,

      oldPrice,

      rating,

      reviews,

      stock: productForm.stock,

      image: productForm.image.trim(),

      shortDescription:
        productForm.shortDescription.trim(),

      description:
        productForm.description.trim(),

      bestFor:
        productForm.bestFor.trim(),

      amazonLink:
        productForm.amazonLink.trim(),

      featured:
        productForm.featured,

      specifications: [],

      pros: [],

      cons: [],
    };

    try {
      setSaving(true);

      const response = await api.post(
        "/products",
        productData
      );

      setSuccessMessage(
        response.data?.message ||
          "Product saved successfully."
      );

      // Go back to Products after a short delay
      setTimeout(() => {
        navigate("/admin/products");
      }, 1200);
    } catch (error) {
      console.error(
        "Save imported product error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to save the product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // RESET
  // ========================================

  const handleReset = () => {
    setProductUrl("");

    setImportResult(null);

    setProductForm(
      createEmptyProduct()
    );

    setErrorMessage("");

    setSuccessMessage("");
  };

  // ========================================
  // UI
  // ========================================

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "950px",
          margin: "0 auto",
        }}
      >
        {/* BACK */}

        <button
          type="button"
          onClick={() =>
            navigate("/admin/products")
          }
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",

            border: "none",
            background: "transparent",

            cursor: "pointer",

            marginBottom: "25px",

            fontSize: "15px",
          }}
        >
          <ArrowLeft size={18} />

          Back to Products
        </button>

        {/* MAIN CARD */}

        <div
          style={{
            background: "#ffffff",

            borderRadius: "18px",

            padding: "35px",

            boxShadow:
              "0 8px 30px rgba(0,0,0,0.06)",
          }}
        >
          {/* TITLE */}

          <div
            style={{
              display: "flex",

              alignItems: "center",

              gap: "12px",

              marginBottom: "10px",
            }}
          >
            <Sparkles size={30} />

            <h1
              style={{
                margin: 0,

                fontSize: "32px",
              }}
            >
              Smart Product Import
            </h1>
          </div>

          <p
            style={{
              color: "#64748b",

              marginBottom: "30px",

              lineHeight: "1.6",
            }}
          >
            Paste an Amazon product
            link, detect the product,
            review its information and
            save it to HikBasket.
          </p>

          {/* ========================================
              URL IMPORT FORM
          ======================================== */}

          <form onSubmit={handleImport}>
            <label
              htmlFor="productUrl"
              style={{
                display: "block",

                fontWeight: "700",

                marginBottom: "10px",
              }}
            >
              Amazon Product URL
            </label>

            <div
              style={{
                display: "flex",

                alignItems: "center",

                gap: "10px",

                border:
                  "1px solid #d1d5db",

                borderRadius: "10px",

                padding: "0 14px",
              }}
            >
              <Link size={20} />

              <input
                id="productUrl"
                type="url"
                value={productUrl}
                onChange={(event) => {
                  setProductUrl(
                    event.target.value
                  );

                  setErrorMessage("");

                  setSuccessMessage("");

                  setImportResult(null);
                }}
                placeholder="https://www.amazon.in/.../dp/ASIN"
                disabled={
                  loading || saving
                }
                style={{
                  flex: 1,

                  border: "none",

                  outline: "none",

                  padding: "15px 0",

                  fontSize: "15px",

                  background:
                    "transparent",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",

                gap: "12px",

                marginTop: "20px",

                flexWrap: "wrap",
              }}
            >
              <button
                type="submit"
                disabled={
                  loading || saving
                }
                style={{
                  display:
                    "inline-flex",

                  alignItems: "center",

                  gap: "8px",

                  padding:
                    "12px 22px",

                  border: "none",

                  borderRadius:
                    "10px",

                  background:
                    "#111827",

                  color: "#ffffff",

                  fontWeight: "700",

                  cursor:
                    loading || saving
                      ? "not-allowed"
                      : "pointer",

                  opacity:
                    loading || saving
                      ? 0.7
                      : 1,
                }}
              >
                {loading ? (
                  <LoaderCircle
                    size={18}
                  />
                ) : (
                  <Sparkles
                    size={18}
                  />
                )}

                {loading
                  ? "Analyzing..."
                  : "Detect Product"}
              </button>

              {(productUrl ||
                importResult) && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={
                    loading || saving
                  }
                  style={{
                    padding:
                      "12px 22px",

                    border:
                      "1px solid #d1d5db",

                    borderRadius:
                      "10px",

                    background:
                      "#ffffff",

                    fontWeight:
                      "700",

                    cursor:
                      "pointer",
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {/* ERROR */}

          {errorMessage && (
            <div
              style={{
                display: "flex",

                gap: "10px",

                alignItems:
                  "flex-start",

                marginTop: "25px",

                padding: "15px",

                borderRadius:
                  "10px",

                background:
                  "#fef2f2",

                color: "#991b1b",
              }}
            >
              <AlertCircle
                size={20}
              />

              <span>
                {errorMessage}
              </span>
            </div>
          )}

          {/* SUCCESS */}

          {successMessage && (
            <div
              style={{
                display: "flex",

                gap: "10px",

                alignItems: "center",

                marginTop: "25px",

                padding: "15px",

                borderRadius:
                  "10px",

                background:
                  "#f0fdf4",

                color: "#166534",
              }}
            >
              <CheckCircle2
                size={20}
              />

              <span>
                {successMessage}
              </span>
            </div>
          )}

          {/* ========================================
              PRODUCT DETECTED
          ======================================== */}

          {importResult && (
            <>
              <div
                style={{
                  marginTop: "30px",

                  border:
                    "1px solid #d1fae5",

                  background:
                    "#f0fdf4",

                  borderRadius:
                    "14px",

                  padding: "25px",
                }}
              >
                <div
                  style={{
                    display: "flex",

                    alignItems:
                      "center",

                    gap: "10px",

                    marginBottom:
                      "20px",
                  }}
                >
                  <CheckCircle2
                    size={25}
                  />

                  <h2
                    style={{
                      margin: 0,

                      fontSize:
                        "22px",
                    }}
                  >
                    Product Detected
                  </h2>
                </div>

                <div
                  style={{
                    display: "grid",

                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(220px, 1fr))",

                    gap: "20px",
                  }}
                >
                  {/* MARKETPLACE */}

                  <div>
                    <strong>
                      Marketplace
                    </strong>

                    <div
                      style={{
                        display: "flex",

                        alignItems:
                          "center",

                        gap: "8px",

                        marginTop:
                          "7px",
                      }}
                    >
                      <ShoppingBag
                        size={18}
                      />

                      {
                        importResult.marketplace
                      }
                    </div>
                  </div>

                  {/* ASIN */}

                  <div>
                    <strong>
                      Amazon ASIN
                    </strong>

                    <div
                      style={{
                        display: "flex",

                        alignItems:
                          "center",

                        gap: "8px",

                        marginTop:
                          "7px",

                        fontFamily:
                          "monospace",
                      }}
                    >
                      <Hash
                        size={18}
                      />

                      {
                        importResult.asin
                      }
                    </div>
                  </div>
                </div>
              </div>

              {/* ========================================
                  PRODUCT PREVIEW / EDIT FORM
              ======================================== */}

              <form
                onSubmit={
                  handleSaveProduct
                }
                style={{
                  marginTop: "30px",

                  borderTop:
                    "1px solid #e5e7eb",

                  paddingTop:
                    "30px",
                }}
              >
                <div
                  style={{
                    marginBottom:
                      "25px",
                  }}
                >
                  <h2
                    style={{
                      margin:
                        "0 0 8px",
                    }}
                  >
                    Product Preview
                  </h2>

                  <p
                    style={{
                      margin: 0,

                      color:
                        "#64748b",

                      lineHeight:
                        "1.6",
                    }}
                  >
                    Automatic Amazon
                    product data is not
                    connected yet. Fill
                    the missing information
                    below, review it, then
                    save the product.
                  </p>
                </div>

                <div
                  style={{
                    display: "grid",

                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(280px, 1fr))",

                    gap: "20px",
                  }}
                >
                  {/* NAME */}

                  <Field
                    label="Product Name *"
                    name="name"
                    value={
                      productForm.name
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Example: Women's V-Neck Maxi Dress"
                  />

                  {/* BRAND */}

                  <Field
                    label="Brand"
                    name="brand"
                    value={
                      productForm.brand
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Example: Shasmi"
                  />

                  {/* CATEGORY */}

                  <Field
                    label="Category *"
                    name="category"
                    value={
                      productForm.category
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Example: Women's Dresses"
                  />

                  {/* PRICE */}

                  <Field
                    label="Current Price *"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      productForm.price
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="598"
                  />

                  {/* OLD PRICE */}

                  <Field
                    label="Old Price"
                    name="oldPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      productForm.oldPrice
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="999"
                  />

                  {/* RATING */}

                  <Field
                    label="Rating"
                    name="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={
                      productForm.rating
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="4.3"
                  />

                  {/* REVIEWS */}

                  <Field
                    label="Number of Reviews"
                    name="reviews"
                    type="number"
                    min="0"
                    step="1"
                    value={
                      productForm.reviews
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="1250"
                  />

                  {/* STOCK */}

                  <div>
                    <label
                      htmlFor="stock"
                      style={
                        labelStyle
                      }
                    >
                      Stock Status
                    </label>

                    <select
                      id="stock"
                      name="stock"
                      value={
                        productForm.stock
                      }
                      onChange={
                        handleChange
                      }
                      style={
                        inputStyle
                      }
                    >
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

                {/* IMAGE */}

                <div
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <Field
                    label="Image URL"
                    name="image"
                    type="url"
                    value={
                      productForm.image
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="https://..."
                  />
                </div>

                {/* IMAGE PREVIEW */}

                {productForm.image && (
                  <div
                    style={{
                      marginTop: "15px",
                    }}
                  >
                    <p
                      style={{
                        fontWeight:
                          "700",
                      }}
                    >
                      Image Preview
                    </p>

                    <img
                      src={
                        productForm.image
                      }
                      alt="Product preview"
                      style={{
                        width: "180px",

                        maxHeight:
                          "240px",

                        objectFit:
                          "contain",

                        border:
                          "1px solid #e5e7eb",

                        borderRadius:
                          "12px",

                        padding:
                          "8px",

                        background:
                          "#ffffff",
                      }}
                      onError={(
                        event
                      ) => {
                        event.currentTarget.style.display =
                          "none";
                      }}
                    />
                  </div>
                )}

                {/* SHORT DESCRIPTION */}

                <div
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <TextAreaField
                    label="Short Description"
                    name="shortDescription"
                    value={
                      productForm.shortDescription
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Write a short description..."
                    rows={3}
                  />
                </div>

                {/* DESCRIPTION */}

                <div
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <TextAreaField
                    label="Full Description"
                    name="description"
                    value={
                      productForm.description
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Write the product description..."
                    rows={5}
                  />
                </div>

                {/* BEST FOR */}

                <div
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <TextAreaField
                    label="Best For"
                    name="bestFor"
                    value={
                      productForm.bestFor
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Example: Casual wear, college, travel..."
                    rows={3}
                  />
                </div>

                {/* AMAZON LINK */}

                <div
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <Field
                    label="Amazon Affiliate Link"
                    name="amazonLink"
                    type="url"
                    value={
                      productForm.amazonLink
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="https://..."
                  />

                  <p
                    style={{
                      margin:
                        "7px 0 0",

                      color:
                        "#64748b",

                      fontSize:
                        "13px",
                    }}
                  >
                    Make sure this is
                    the affiliate link
                    you intend to use,
                    not just a normal
                    Amazon URL.
                  </p>
                </div>

                {/* FEATURED */}

                <label
                  style={{
                    display: "flex",

                    alignItems:
                      "center",

                    gap: "10px",

                    marginTop:
                      "25px",

                    cursor:
                      "pointer",

                    fontWeight:
                      "700",
                  }}
                >
                  <input
                    type="checkbox"
                    name="featured"
                    checked={
                      productForm.featured
                    }
                    onChange={
                      handleChange
                    }
                  />

                  Show as Featured
                  Product
                </label>

                {/* SAVE */}

                <div
                  style={{
                    display: "flex",

                    gap: "12px",

                    marginTop:
                      "30px",

                    flexWrap:
                      "wrap",
                  }}
                >
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      display:
                        "inline-flex",

                      alignItems:
                        "center",

                      justifyContent:
                        "center",

                      gap: "8px",

                      padding:
                        "13px 24px",

                      border: "none",

                      borderRadius:
                        "10px",

                      background:
                        "#111827",

                      color:
                        "#ffffff",

                      fontWeight:
                        "700",

                      cursor: saving
                        ? "not-allowed"
                        : "pointer",

                      opacity: saving
                        ? 0.7
                        : 1,
                    }}
                  >
                    {saving ? (
                      <LoaderCircle
                        size={18}
                      />
                    ) : (
                      <Save
                        size={18}
                      />
                    )}

                    {saving
                      ? "Saving..."
                      : "Save Product"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

// ========================================
// REUSABLE FIELD
// ========================================

const labelStyle = {
  display: "block",

  marginBottom: "8px",

  fontWeight: "700",

  fontSize: "14px",
};

const inputStyle = {
  width: "100%",

  boxSizing: "border-box",

  padding: "12px 14px",

  border:
    "1px solid #d1d5db",

  borderRadius: "9px",

  outline: "none",

  fontSize: "15px",

  background: "#ffffff",
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  min,
  max,
  step,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        style={labelStyle}
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        style={inputStyle}
      />
    </div>
  );
}

// ========================================
// REUSABLE TEXT AREA
// ========================================

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  rows = 4,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        style={labelStyle}
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        style={{
          ...inputStyle,

          resize: "vertical",

          fontFamily: "inherit",
        }}
      />
    </div>
  );
}

export default AdminImportProduct;