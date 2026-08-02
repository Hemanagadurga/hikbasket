import {
  Edit,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  X,
} from "lucide-react";

import { useEffect, useState } from "react";

import api from "../services/api";

import "../styles/admin-brands.css";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  logo: "",
  featured: false,
  active: true,
};

function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/brands");

      const brandData = Array.isArray(response.data)
        ? response.data
        : response.data.brands || [];

      setBrands(brandData);
    } catch (error) {
      console.error("Load brands error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load brands."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleNameChange = (event) => {
    const name = event.target.value;

    setFormData((currentData) => ({
      ...currentData,
      name,

      slug: editingBrand
        ? currentData.slug
        : name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  };

  const openAddForm = () => {
    setEditingBrand(null);
    setFormData(emptyForm);
    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const openEditForm = (brand) => {
    setEditingBrand(brand);

    setFormData({
      name: brand.name || "",
      slug: brand.slug || "",
      description: brand.description || "",
      logo: brand.logo || "",
      featured: brand.featured === true,
      active: brand.active !== false,
    });

    setErrorMessage("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingBrand(null);
    setFormData(emptyForm);
    setErrorMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setErrorMessage("Please enter the brand name.");
      return;
    }

    if (!formData.slug.trim()) {
      setErrorMessage("Please enter the brand slug.");
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (editingBrand) {
        await api.put(
          `/brands/${editingBrand._id}`,
          formData
        );

        setSuccessMessage(
          "Brand updated successfully."
        );
      } else {
        await api.post("/brands", formData);

        setSuccessMessage(
          "Brand added successfully."
        );
      }

      setShowForm(false);
      setEditingBrand(null);
      setFormData(emptyForm);

      await fetchBrands();
    } catch (error) {
      console.error("Save brand error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to save brand."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${brand.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");

      await api.delete(`/brands/${brand._id}`);

      setSuccessMessage(
        "Brand deleted successfully."
      );

      await fetchBrands();
    } catch (error) {
      console.error("Delete brand error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to delete brand."
      );
    }
  };

  const activeBrands = brands.filter(
    (brand) => brand.active !== false
  ).length;

  const featuredBrands = brands.filter(
    (brand) => brand.featured === true
  ).length;

  return (
    <main className="admin-brands-page">
      <div className="admin-brands-container">
        <div className="brands-page-header">
          <div>
            <p className="brands-label">
              PRODUCT ORGANIZATION
            </p>

            <h1>Brands Management</h1>

            <p className="brands-description">
              Create and manage product brands for HikBasket.
            </p>
          </div>

          <div className="brands-header-actions">
            <button
              type="button"
              className="brand-refresh-button"
              onClick={fetchBrands}
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <button
              type="button"
              className="brand-add-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Brand
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="brand-error-message">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="brand-success-message">
            {successMessage}
          </div>
        )}

        <div className="brand-stats">
          <div className="brand-stat-card">
            <div className="brand-stat-icon">
              <Tags size={25} />
            </div>

            <div>
              <h2>{brands.length}</h2>
              <p>Total Brands</p>
            </div>
          </div>

          <div className="brand-stat-card">
            <div className="brand-stat-icon">
              <Tags size={25} />
            </div>

            <div>
              <h2>{activeBrands}</h2>
              <p>Active Brands</p>
            </div>
          </div>

          <div className="brand-stat-card">
            <div className="brand-stat-icon">
              <Tags size={25} />
            </div>

            <div>
              <h2>{featuredBrands}</h2>
              <p>Featured Brands</p>
            </div>
          </div>
        </div>

        {loading && (
          <div className="brands-loading">
            Loading brands...
          </div>
        )}

        {!loading && brands.length === 0 && (
          <div className="brands-empty">
            <Tags size={45} />

            <h2>No brands yet</h2>

            <p>
              Create your first HikBasket brand.
            </p>

            <button
              type="button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Brand
            </button>
          </div>
        )}

        {!loading && brands.length > 0 && (
          <div className="brands-table-wrapper">
            <table className="brands-table">
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Slug</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {brands.map((brand) => (
                  <tr key={brand._id}>
                    <td>
                      <div className="brand-name-cell">
                        {brand.logo ? (
                          <img
                            src={brand.logo}
                            alt={brand.name}
                          />
                        ) : (
                          <div className="brand-placeholder-image">
                            <Tags size={21} />
                          </div>
                        )}

                        <div>
                          <strong>{brand.name}</strong>

                          <p>
                            {brand.description ||
                              "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <code>{brand.slug}</code>
                    </td>

                    <td>
                      <span
                        className={
                          brand.featured
                            ? "brand-badge featured"
                            : "brand-badge normal"
                        }
                      >
                        {brand.featured
                          ? "Featured"
                          : "Normal"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          brand.active !== false
                            ? "brand-badge active"
                            : "brand-badge inactive"
                        }
                      >
                        {brand.active !== false
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {brand.createdAt
                        ? new Date(
                            brand.createdAt
                          ).toLocaleDateString(
                            "en-IN"
                          )
                        : "-"}
                    </td>

                    <td>
                      <div className="brand-actions">
                        <button
                          type="button"
                          className="brand-edit-button"
                          onClick={() =>
                            openEditForm(brand)
                          }
                        >
                          <Edit size={17} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="brand-delete-button"
                          onClick={() =>
                            handleDelete(brand)
                          }
                        >
                          <Trash2 size={17} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showForm && (
          <div className="brand-modal-overlay">
            <div className="brand-modal">
              <div className="brand-modal-header">
                <div>
                  <h2>
                    {editingBrand
                      ? "Edit Brand"
                      : "Add Brand"}
                  </h2>

                  <p>
                    {editingBrand
                      ? "Update the brand information."
                      : "Create a new product brand."}
                  </p>
                </div>

                <button
                  type="button"
                  className="brand-modal-close"
                  onClick={closeForm}
                >
                  <X size={22} />
                </button>
              </div>

              <form
                className="brand-form"
                onSubmit={handleSubmit}
              >
                <div className="brand-form-group">
                  <label>
                    Brand Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleNameChange}
                    placeholder="Example: Logitech"
                    required
                  />
                </div>

                <div className="brand-form-group">
                  <label>Slug *</label>

                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="logitech"
                    required
                  />
                </div>

                <div className="brand-form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe this brand..."
                    rows="4"
                  />
                </div>

                <div className="brand-form-group">
                  <label>Logo URL</label>

                  <input
                    type="text"
                    name="logo"
                    value={formData.logo}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="brand-checkboxes">
                  <label>
                    <input
                      type="checkbox"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleChange}
                    />

                    Featured brand
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      name="active"
                      checked={formData.active}
                      onChange={handleChange}
                    />

                    Active
                  </label>
                </div>

                <div className="brand-form-actions">
                  <button
                    type="button"
                    className="brand-cancel-button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="brand-save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingBrand
                        ? "Update Brand"
                        : "Add Brand"}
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

export default AdminBrands;