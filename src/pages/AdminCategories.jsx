import {
  Edit,
  FolderTree,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import api from "../services/api";
import "../styles/admin-categories.css";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  featured: false,
  active: true,
};

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState(null);

  // -----------------------------
  // Load categories
  // -----------------------------

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/categories");

      const categoryData = Array.isArray(response.data)
        ? response.data
        : response.data.categories || [];

      setCategories(categoryData);
    } catch (error) {
      console.error("Load categories error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // -----------------------------
  // Input change
  // -----------------------------

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setFormData((currentData) => ({
      ...currentData,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  // -----------------------------
  // Generate slug from name
  // -----------------------------

  const handleNameChange = (event) => {
    const name = event.target.value;

    setFormData((currentData) => ({
      ...currentData,
      name,

      slug: editingCategory
        ? currentData.slug
        : name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  };

  // -----------------------------
  // Open Add form
  // -----------------------------

  const openAddForm = () => {
    setEditingCategory(null);
    setFormData(emptyForm);

    setErrorMessage("");
    setSuccessMessage("");

    setShowForm(true);
  };

  // -----------------------------
  // Open Edit form
  // -----------------------------

  const openEditForm = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
      featured: category.featured === true,
      active: category.active !== false,
    });

    setErrorMessage("");
    setSuccessMessage("");

    setShowForm(true);
  };

  // -----------------------------
  // Close form
  // -----------------------------

  const closeForm = () => {
    setShowForm(false);
    setEditingCategory(null);
    setFormData(emptyForm);
    setErrorMessage("");
  };

  // -----------------------------
  // Add / Update category
  // -----------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setErrorMessage(
        "Please enter the category name."
      );
      return;
    }

    if (!formData.slug.trim()) {
      setErrorMessage(
        "Please enter the category slug."
      );
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory._id}`,
          formData
        );

        setSuccessMessage(
          "Category updated successfully."
        );
      } else {
        await api.post(
          "/categories",
          formData
        );

        setSuccessMessage(
          "Category added successfully."
        );
      }

      setShowForm(false);
      setEditingCategory(null);
      setFormData(emptyForm);

      await fetchCategories();
    } catch (error) {
      console.error("Save category error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // Delete category
  // -----------------------------

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");

      await api.delete(
        `/categories/${category._id}`
      );

      setSuccessMessage(
        "Category deleted successfully."
      );

      await fetchCategories();
    } catch (error) {
      console.error("Delete category error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to delete category."
      );
    }
  };

  // -----------------------------
  // Statistics
  // -----------------------------

  const activeCategories = categories.filter(
    (category) => category.active !== false
  ).length;

  const featuredCategories = categories.filter(
    (category) => category.featured === true
  ).length;

  return (
    <main className="admin-categories-page">
      <div className="admin-categories-container">

        {/* HEADER */}

        <div className="categories-page-header">
          <div>
            <p className="categories-label">
              PRODUCT ORGANIZATION
            </p>

            <h1>Categories Management</h1>

            <p className="categories-description">
              Create and manage product categories for
              HikBasket.
            </p>
          </div>

          <div className="categories-header-actions">
            <button
              type="button"
              className="category-refresh-button"
              onClick={fetchCategories}
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <button
              type="button"
              className="category-add-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Category
            </button>
          </div>
        </div>

        {/* MESSAGES */}

        {errorMessage && (
          <div className="category-error-message">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="category-success-message">
            {successMessage}
          </div>
        )}

        {/* STATISTICS */}

        <div className="category-stats">
          <div className="category-stat-card">
            <div className="category-stat-icon">
              <FolderTree size={25} />
            </div>

            <div>
              <h2>{categories.length}</h2>
              <p>Total Categories</p>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-icon">
              <FolderTree size={25} />
            </div>

            <div>
              <h2>{activeCategories}</h2>
              <p>Active Categories</p>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-icon">
              <FolderTree size={25} />
            </div>

            <div>
              <h2>{featuredCategories}</h2>
              <p>Featured Categories</p>
            </div>
          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="categories-loading">
            Loading categories...
          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          categories.length === 0 && (
            <div className="categories-empty">
              <FolderTree size={45} />

              <h2>No categories yet</h2>

              <p>
                Create your first HikBasket category.
              </p>

              <button
                type="button"
                onClick={openAddForm}
              >
                <Plus size={18} />
                Add Category
              </button>
            </div>
          )}

        {/* CATEGORY TABLE */}

        {!loading &&
          categories.length > 0 && (
            <div className="categories-table-wrapper">
              <table className="categories-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Featured</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map(
                    (category) => (
                      <tr key={category._id}>
                        <td>
                          <div className="category-name-cell">
                            {category.image ? (
                              <img
                                src={
                                  category.image
                                }
                                alt={
                                  category.name
                                }
                              />
                            ) : (
                              <div className="category-placeholder-image">
                                <FolderTree
                                  size={21}
                                />
                              </div>
                            )}

                            <div>
                              <strong>
                                {category.name}
                              </strong>

                              <p>
                                {category.description ||
                                  "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td>
                          <code>
                            {category.slug}
                          </code>
                        </td>

                        <td>
                          <span
                            className={
                              category.featured
                                ? "category-badge featured"
                                : "category-badge normal"
                            }
                          >
                            {category.featured
                              ? "Featured"
                              : "Normal"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              category.active !==
                              false
                                ? "category-badge active"
                                : "category-badge inactive"
                            }
                          >
                            {category.active !==
                            false
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          {category.createdAt
                            ? new Date(
                                category.createdAt
                              ).toLocaleDateString(
                                "en-IN"
                              )
                            : "-"}
                        </td>

                        <td>
                          <div className="category-actions">
                            <button
                              type="button"
                              className="category-edit-button"
                              onClick={() =>
                                openEditForm(
                                  category
                                )
                              }
                            >
                              <Edit size={17} />
                              Edit
                            </button>

                            <button
                              type="button"
                              className="category-delete-button"
                              onClick={() =>
                                handleDelete(
                                  category
                                )
                              }
                            >
                              <Trash2
                                size={17}
                              />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}

        {/* ADD / EDIT MODAL */}

        {showForm && (
          <div className="category-modal-overlay">
            <div className="category-modal">

              <div className="category-modal-header">
                <div>
                  <h2>
                    {editingCategory
                      ? "Edit Category"
                      : "Add Category"}
                  </h2>

                  <p>
                    {editingCategory
                      ? "Update the category information."
                      : "Create a new product category."}
                  </p>
                </div>

                <button
                  type="button"
                  className="category-modal-close"
                  onClick={closeForm}
                >
                  <X size={22} />
                </button>
              </div>

              <form
                className="category-form"
                onSubmit={handleSubmit}
              >
                <div className="category-form-group">
                  <label>
                    Category Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={
                      handleNameChange
                    }
                    placeholder="Example: Electronics"
                    required
                  />
                </div>

                <div className="category-form-group">
                  <label>Slug *</label>

                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="electronics"
                    required
                  />
                </div>

                <div className="category-form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={
                      formData.description
                    }
                    onChange={handleChange}
                    placeholder="Describe this category..."
                    rows="4"
                  />
                </div>

                <div className="category-form-group">
                  <label>Image URL</label>

                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="category-checkboxes">
                  <label>
                    <input
                      type="checkbox"
                      name="featured"
                      checked={
                        formData.featured
                      }
                      onChange={handleChange}
                    />

                    Featured category
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      name="active"
                      checked={
                        formData.active
                      }
                      onChange={handleChange}
                    />

                    Active
                  </label>
                </div>

                <div className="category-form-actions">
                  <button
                    type="button"
                    className="category-cancel-button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="category-save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingCategory
                        ? "Update Category"
                        : "Add Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminCategories;