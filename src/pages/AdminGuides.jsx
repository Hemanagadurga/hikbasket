import { useEffect, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/admin-guides.css";

function AdminGuides() {
  const navigate = useNavigate();

  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchGuides = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get("/guides");

      const guideData = Array.isArray(response.data)
        ? response.data
        : response.data.guides || [];

      setGuides(guideData);
    } catch (error) {
      console.error("Unable to load guides:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load buying guides."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuides();
  }, []);

  const handleDelete = async (guideId) => {
    const confirmed = window.confirm(
      "Do you want to delete this buying guide?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/guides/${guideId}`);

      setGuides((currentGuides) =>
        currentGuides.filter(
          (guide) => guide._id !== guideId
        )
      );
    } catch (error) {
      console.error("Unable to delete guide:", error);

      alert(
        error.response?.data?.message ||
          "Unable to delete guide."
      );
    }
  };

  return (
    <main className="admin-guides-page">
      <div className="admin-guides-container">
        <div className="admin-guides-header">
          <div>
            <h1>Buying Guides</h1>
            <p>
              Create, edit and manage HikBasket buying guides.
            </p>
          </div>

          <button
            type="button"
            className="admin-guide-add-btn"
            onClick={() =>
              navigate("/admin/guides/add")
            }
          >
            <Plus size={18} />
            Add Guide
          </button>
        </div>

        {loading ? (
          <div className="admin-guides-message">
            Loading guides...
          </div>
        ) : errorMessage ? (
          <div className="admin-guides-message error">
            {errorMessage}
          </div>
        ) : guides.length === 0 ? (
          <div className="admin-guides-message">
            No buying guides created yet.
          </div>
        ) : (
          <div className="admin-guides-table-wrapper">
            <table className="admin-guides-table">
              <thead>
                <tr>
                  <th>Guide</th>
                  <th>Category</th>
                  <th>Read Time</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {guides.map((guide) => (
                  <tr key={guide._id}>
                    <td>
                      <div className="admin-guide-info">
                        <img
                          src={guide.image}
                          alt={guide.title}
                        />

                        <div>
                          <strong>{guide.title}</strong>
                          <small>{guide.slug}</small>
                        </div>
                      </div>
                    </td>

                    <td>{guide.category}</td>

                    <td>
                      {guide.readTime || "5 min read"}
                    </td>

                    <td>
                      {guide.featured ? "Yes" : "No"}
                    </td>

                    <td>
                      <div className="admin-guide-actions">
                        <button
                          type="button"
                          className="admin-guide-edit-btn"
                          onClick={() =>
                            navigate(
                              `/admin/guides/edit/${guide._id}`
                            )
                          }
                        >
                          <Edit size={17} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-guide-delete-btn"
                          onClick={() =>
                            handleDelete(guide._id)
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
      </div>
    </main>
  );
}

export default AdminGuides;