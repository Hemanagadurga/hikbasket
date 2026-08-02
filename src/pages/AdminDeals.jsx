import {
  BadgePercent,
  Edit,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../services/api";
import "../styles/admin-deals.css";

const emptyForm = {
  title: "",
  productId: "",
  discountType: "percentage",
  discountValue: "",
    startDate: "",
  endDate: "",
  active: true,
};

function AdminDeals() {
  const [deals, setDeals] =
    useState([]);

  const [products, setProducts] =
    useState([]);

  const [formData, setFormData] =
    useState(emptyForm);

  const [editingDeal, setEditingDeal] =
    useState(null);

  const [showForm, setShowForm] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const [
        dealsResponse,
        productsResponse,
      ] = await Promise.all([
        api.get("/deals"),
        api.get("/products"),
      ]);

      setDeals(
        dealsResponse.data.deals || []
      );

      setProducts(
        Array.isArray(
          productsResponse.data
        )
          ? productsResponse.data
          : productsResponse.data
              .products || []
      );
    } catch (error) {
      console.error(
        "Load deals error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load deals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const openAddForm = () => {
    setEditingDeal(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (deal) => {
    setEditingDeal(deal);

    setFormData({
      title: deal.title || "",

      productId:
        deal.productId?._id ||
        deal.productId ||
        "",

      discountType:
        deal.discountType ||
        "percentage",

      discountValue:
        deal.discountValue ?? "",

      

      startDate: deal.startDate
        ? new Date(
            deal.startDate
          )
            .toISOString()
            .slice(0, 10)
        : "",

      endDate: deal.endDate
        ? new Date(
            deal.endDate
          )
            .toISOString()
            .slice(0, 10)
        : "",

      active:
        deal.active !== false,
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingDeal(null);
    setFormData(emptyForm);
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const data = {
        ...formData,
        discountValue: Number(
          formData.discountValue
        ),
        salePrice: Number(
          formData.salePrice
        ),
      };

      if (editingDeal) {
        await api.put(
          `/deals/${editingDeal._id}`,
          data
        );

        setSuccessMessage(
          "Deal updated successfully."
        );
      } else {
        await api.post(
          "/deals",
          data
        );

        setSuccessMessage(
          "Deal created successfully."
        );
      }

      closeForm();
      await fetchData();
    } catch (error) {
      console.error(
        "Save deal error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to save deal."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (
    deal
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${deal.title}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/deals/${deal._id}`
      );

      setSuccessMessage(
        "Deal deleted successfully."
      );

      await fetchData();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to delete deal."
      );
    }
  };

  const activeDeals = useMemo(() => {
    const now = new Date();

    return deals.filter(
      (deal) =>
        deal.active &&
        new Date(
          deal.startDate
        ) <= now &&
        new Date(
          deal.endDate
        ) >= now
    ).length;
  }, [deals]);

  return (
    <main className="admin-deals-page">
      <div className="admin-deals-container">
        <div className="deals-header">
          <div>
            <p className="deals-label">
              PROMOTIONS
            </p>

            <h1>
              Deals Management
            </h1>

            <p>
              Create and manage
              product offers.
            </p>
          </div>

          <div className="deals-header-actions">
            <button
              type="button"
              className="deal-refresh-btn"
              onClick={fetchData}
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <button
              type="button"
              className="deal-add-btn"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Deal
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="deal-message error">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="deal-message success">
            {successMessage}
          </div>
        )}

        <div className="deal-stats">
          <div className="deal-stat-card">
            <BadgePercent size={26} />

            <div>
              <strong>
                {deals.length}
              </strong>

              <span>
                Total Deals
              </span>
            </div>
          </div>

          <div className="deal-stat-card">
            <BadgePercent size={26} />

            <div>
              <strong>
                {activeDeals}
              </strong>

              <span>
                Active Deals
              </span>
            </div>
          </div>

          <div className="deal-stat-card">
            <BadgePercent size={26} />

            <div>
              <strong>
                {deals.length -
                  activeDeals}
              </strong>

              <span>
                Inactive / Expired
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="deals-state">
            Loading deals...
          </div>
        ) : deals.length === 0 ? (
          <div className="deals-state">
            No deals created yet.
          </div>
        ) : (
          <div className="deals-table-wrapper">
            <table className="deals-table">
              <thead>
                <tr>
                  <th>Deal</th>
                  <th>Product</th>
                  <th>Discount</th>
                  <th>Sale Price</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {deals.map(
                  (deal) => (
                    <tr key={deal._id}>
                      <td>
                        <strong>
                          {deal.title}
                        </strong>
                      </td>

                      <td>
                        {deal.productId
                          ?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        {deal.discountType ===
                        "percentage"
                          ? `${deal.discountValue}%`
                          : `₹${Number(
                              deal.discountValue
                            ).toLocaleString(
                              "en-IN"
                            )}`}
                      </td>

                      <td>
                        ₹
                        {Number(
                          deal.salePrice
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </td>

                      <td>
                        <small>
                          {new Date(
                            deal.startDate
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                          {" → "}
                          {new Date(
                            deal.endDate
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                        </small>
                      </td>

                      <td>
                        <span
                          className={
                            deal.active
                              ? "deal-status active"
                              : "deal-status inactive"
                          }
                        >
                          {deal.active
                            ? "Enabled"
                            : "Disabled"}
                        </span>
                      </td>

                      <td>
                        <div className="deal-actions">
                          <button
                            type="button"
                            className="deal-edit-btn"
                            onClick={() =>
                              openEditForm(
                                deal
                              )
                            }
                          >
                            <Edit
                              size={
                                16
                              }
                            />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="deal-delete-btn"
                            onClick={() =>
                              handleDelete(
                                deal
                              )
                            }
                          >
                            <Trash2
                              size={
                                16
                              }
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

        {showForm && (
          <div className="deal-modal-overlay">
            <div className="deal-modal">
              <div className="deal-modal-header">
                <div>
                  <h2>
                    {editingDeal
                      ? "Edit Deal"
                      : "Add Deal"}
                  </h2>

                  <p>
                    Configure the
                    product offer.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="deal-modal-close"
                >
                  <X size={22} />
                </button>
              </div>

              <form
                className="deal-form"
                onSubmit={
                  handleSubmit
                }
              >
                <div className="deal-field">
                  <label>
                    Deal Title
                  </label>

                  <input
                    name="title"
                    value={
                      formData.title
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Summer Keyboard Offer"
                    required
                  />
                </div>

                <div className="deal-field">
                  <label>
                    Product
                  </label>

                  <select
                    name="productId"
                    value={
                      formData.productId
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >
                    <option value="">
                      Select product
                    </option>

                    {products.map(
                      (product) => (
                        <option
                          key={
                            product._id
                          }
                          value={
                            product._id
                          }
                        >
                          {
                            product.name
                          }
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="deal-form-row">
                  <div className="deal-field">
                    <label>
                      Discount Type
                    </label>

                    <select
                      name="discountType"
                      value={
                        formData.discountType
                      }
                      onChange={
                        handleChange
                      }
                    >
                      <option value="percentage">
                        Percentage
                      </option>

                      <option value="fixed">
                        Fixed Amount
                      </option>
                    </select>
                  </div>

                  <div className="deal-field">
                    <label>
                      Discount Value
                    </label>

                    <input
                      type="number"
                      name="discountValue"
                      min="0"
                      value={
                        formData.discountValue
                      }
                      onChange={
                        handleChange
                      }
                      required
                    />
                  </div>
                </div>

                

                <div className="deal-form-row">
                  <div className="deal-field">
                    <label>
                      Start Date
                    </label>

                    <input
                      type="date"
                      name="startDate"
                      value={
                        formData.startDate
                      }
                      onChange={
                        handleChange
                      }
                      required
                    />
                  </div>

                  <div className="deal-field">
                    <label>
                      End Date
                    </label>

                    <input
                      type="date"
                      name="endDate"
                      value={
                        formData.endDate
                      }
                      onChange={
                        handleChange
                      }
                      required
                    />
                  </div>
                </div>

                <label className="deal-checkbox">
                  <input
                    type="checkbox"
                    name="active"
                    checked={
                      formData.active
                    }
                    onChange={
                      handleChange
                    }
                  />

                  Enable this deal
                </label>

                <div className="deal-form-actions">
                  <button
                    type="button"
                    className="deal-cancel-btn"
                    onClick={
                      closeForm
                    }
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="deal-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingDeal
                        ? "Update Deal"
                        : "Create Deal"}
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

export default AdminDeals;