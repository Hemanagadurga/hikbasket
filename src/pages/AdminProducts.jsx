import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  X,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

import "../styles/admin-products.css";

function AdminProducts() {
  const navigate =
    useNavigate();

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    productList,
    setProductList,
  ] = useState([]);

  const [
    productToDelete,
    setProductToDelete,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // ========================================
  // LOAD PRODUCTS
  // ========================================

  useEffect(() => {
    const fetchProducts =
      async () => {
        try {
          setLoading(true);
          setErrorMessage("");

          const response =
            await api.get(
              "/products"
            );

          setProductList(
            response.data
              .products || []
          );
        } catch (error) {
          console.error(
            "Failed to fetch products:",
            error
          );

          setErrorMessage(
            error.response?.data
              ?.message ||
              "Unable to load products. Make sure the backend server is running."
          );
        } finally {
          setLoading(false);
        }
      };

    fetchProducts();
  }, []);

  // ========================================
  // SEARCH
  // ========================================

  const filteredProducts =
    useMemo(() => {
      const query =
        searchTerm
          .trim()
          .toLowerCase();

      if (!query) {
        return productList;
      }

      return productList.filter(
        (product) => {
          return (
            product.name
              ?.toLowerCase()
              .includes(query) ||
            product.brand
              ?.toLowerCase()
              .includes(query) ||
            product.category
              ?.toLowerCase()
              .includes(query)
          );
        }
      );
    }, [
      searchTerm,
      productList,
    ]);

  // ========================================
  // EDIT
  // ========================================

  const handleEdit = (
    productId
  ) => {
    navigate(
      `/admin/products/edit/${productId}`
    );
  };

  // ========================================
  // DELETE
  // ========================================

  const openDeleteModal = (
    product
  ) => {
    setProductToDelete(
      product
    );

    setSuccessMessage("");
    setErrorMessage("");
  };

  const closeDeleteModal =
    () => {
      if (deleting) {
        return;
      }

      setProductToDelete(
        null
      );
    };

  const confirmDelete =
    async () => {
      if (
        !productToDelete?._id
      ) {
        return;
      }

      try {
        setDeleting(true);

        setErrorMessage("");

        await api.delete(
          `/products/${productToDelete._id}`
        );

        setProductList(
          (currentProducts) =>
            currentProducts.filter(
              (product) =>
                product._id !==
                productToDelete._id
            )
        );

        setSuccessMessage(
          `"${productToDelete.name}" was deleted successfully.`
        );

        setProductToDelete(
          null
        );
      } catch (error) {
        console.error(
          "Failed to delete product:",
          error
        );

        setErrorMessage(
          error.response?.data
            ?.message ||
            "Unable to delete the product. Please try again."
        );
      } finally {
        setDeleting(false);
      }
    };

  // ========================================
  // UI
  // ========================================

  return (
    <main className="admin-products-page">
      <div className="admin-products-container">

        <button
          type="button"
          className="products-back-button"
          onClick={() =>
            navigate("/admin")
          }
        >
          <ArrowLeft
            size={18}
          />

          Back to Dashboard
        </button>

        <div className="products-header">
          <div>
            <h1>
              Products
            </h1>

            <p>
              Manage all affiliate
              products from one
              place.
            </p>
          </div>

          <div className="products-header-actions">

            {/* NEW SMART IMPORT */}

            <button
              type="button"
              className="import-product-btn"
              onClick={() =>
                navigate(
                  "/admin/products/import"
                )
              }
            >
              <Sparkles
                size={18}
              />

              Import Product
            </button>

            {/* MANUAL PRODUCT */}

            <button
              type="button"
              className="add-btn"
              onClick={() =>
                navigate(
                  "/admin/products/add"
                )
              }
            >
              <Plus
                size={18}
              />

              Add Product
            </button>
          </div>
        </div>

        {successMessage && (
          <div className="products-success-message">
            <span>
              {successMessage}
            </span>

            <button
              type="button"
              aria-label="Close success message"
              onClick={() =>
                setSuccessMessage(
                  ""
                )
              }
            >
              <X
                size={18}
              />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="products-error-message">
            <span>
              {errorMessage}
            </span>

            <button
              type="button"
              aria-label="Close error message"
              onClick={() =>
                setErrorMessage(
                  ""
                )
              }
            >
              <X
                size={18}
              />
            </button>
          </div>
        )}

        <div className="search-box">
          <Search
            size={18}
          />

          <input
            type="search"
            value={
              searchTerm
            }
            onChange={(
              event
            ) =>
              setSearchTerm(
                event.target
                  .value
              )
            }
            placeholder="Search by product, brand or category..."
          />
        </div>

        {loading ? (
          <div className="products-loading-message">
            Loading
            products...
          </div>
        ) : (
          <>
            <div className="products-result-info">
              Showing{" "}
              {
                filteredProducts.length
              }{" "}
              of{" "}
              {
                productList.length
              }{" "}
              products
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>
                      Product
                    </th>

                    <th>
                      Brand
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Price
                    </th>

                    <th>
                      Rating
                    </th>

                    <th>
                      Stock
                    </th>

                    <th>
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.length >
                  0 ? (
                    filteredProducts.map(
                      (
                        product
                      ) => (
                        <tr
                          key={
                            product._id
                          }
                        >
                          <td>
                            {
                              product.name
                            }
                          </td>

                          <td>
                            {
                              product.brand
                            }
                          </td>

                          <td>
                            {
                              product.category
                            }
                          </td>

                          <td>
                            ₹
                            {
                              product.price
                            }
                          </td>

                          <td>
                            ⭐{" "}
                            {
                              product.rating
                            }
                          </td>

                          <td>
                            {
                              product.stock
                            }
                          </td>

                          <td className="action-buttons">
                            <button
                              type="button"
                              className="edit-btn"
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                              onClick={() =>
                                handleEdit(
                                  product._id
                                )
                              }
                            >
                              <Pencil
                                size={
                                  16
                                }
                              />
                            </button>

                            <button
                              type="button"
                              className="delete-btn"
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                              onClick={() =>
                                openDeleteModal(
                                  product
                                )
                              }
                            >
                              <Trash2
                                size={
                                  16
                                }
                              />
                            </button>
                          </td>
                        </tr>
                      )
                    )
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="no-products-message"
                      >
                        {searchTerm
                          ? `No products found for "${searchTerm}".`
                          : "No products are available."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {productToDelete && (
        <div
          className="delete-modal-overlay"
          role="presentation"
          onClick={
            closeDeleteModal
          }
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(
              event
            ) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="delete-modal-close"
              aria-label="Close delete confirmation"
              onClick={
                closeDeleteModal
              }
              disabled={
                deleting
              }
            >
              <X
                size={20}
              />
            </button>

            <div className="delete-modal-icon">
              <AlertTriangle
                size={28}
              />
            </div>

            <h2 id="delete-modal-title">
              Delete Product
            </h2>

            <p>
              Are you sure you
              want to delete{" "}
              <strong>
                "
                {
                  productToDelete.name
                }
                "
              </strong>
              ?
            </p>

            <p className="delete-modal-warning">
              This product will
              be permanently
              deleted from
              MongoDB.
            </p>

            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-modal-cancel"
                onClick={
                  closeDeleteModal
                }
                disabled={
                  deleting
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-modal-confirm"
                onClick={
                  confirmDelete
                }
                disabled={
                  deleting
                }
              >
                <Trash2
                  size={17}
                />

                {deleting
                  ? "Deleting..."
                  : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminProducts;