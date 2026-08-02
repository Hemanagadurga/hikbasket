import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import ImageUpload from "../components/ImageUpload";

import "../styles/admin-guides.css";

const initialFormData = {
  title: "",
  slug: "",
  category: "",
  summary: "",
  content: "",
  image: "",
  readTime: "5 min read",
  featured: false,
};

function AdminAddGuide() {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState(initialFormData);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [message, setMessage] = useState("");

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

    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.image) {
      setMessage(
        "Please upload a guide image."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      await api.post("/guides", {
        ...formData,
      });

      setMessage(
        "Buying guide created successfully."
      );

      setTimeout(() => {
        navigate("/admin/guides");
      }, 800);
    } catch (error) {
      console.error(
        "Unable to create guide:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to create buying guide."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-guide-form-page">
      <div className="admin-guide-form-container">
        <button
          type="button"
          className="admin-guide-back-btn"
          onClick={() =>
            navigate("/admin/guides")
          }
        >
          <ArrowLeft size={18} />
          Back to Guides
        </button>

        <div className="admin-guide-form-header">
          <h1>Add Buying Guide</h1>

          <p>
            Create a new guide for HikBasket visitors.
          </p>
        </div>

        <form
          className="admin-guide-form"
          onSubmit={handleSubmit}
        >
          <div className="admin-guide-form-grid">
            <div className="admin-guide-field full">
              <label htmlFor="title">
                Guide Title
              </label>

              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-guide-field">
              <label htmlFor="slug">
                Slug
              </label>

              <input
                id="slug"
                name="slug"
                type="text"
                value={formData.slug}
                onChange={handleChange}
                placeholder="best-keyboards-2026"
                required
              />
            </div>

            <div className="admin-guide-field">
              <label htmlFor="category">
                Category
              </label>

              <input
                id="category"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-guide-field">
              <label htmlFor="readTime">
                Read Time
              </label>

              <input
                id="readTime"
                name="readTime"
                type="text"
                value={formData.readTime}
                onChange={handleChange}
              />
            </div>

            <div className="admin-guide-field full">
              <label>Guide Image</label>

              <ImageUpload
                imageUrl={formData.image}
                onUploadSuccess={(imageUrl) =>
                  setFormData((current) => ({
                    ...current,
                    image: imageUrl,
                  }))
                }
              />
            </div>

            <div className="admin-guide-field full">
              <label htmlFor="summary">
                Summary
              </label>

              <textarea
                id="summary"
                name="summary"
                rows="3"
                value={formData.summary}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-guide-field full">
              <label htmlFor="content">
                Guide Content
              </label>

              <textarea
                id="content"
                name="content"
                rows="12"
                value={formData.content}
                onChange={handleChange}
                placeholder="Write the complete buying guide here..."
                required
              />
            </div>

            <label className="admin-guide-checkbox">
              <input
                type="checkbox"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
              />

              <span>
                Show this guide as featured
              </span>
            </label>
          </div>

          {message && (
            <p className="admin-guide-message">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="admin-guide-save-btn"
            disabled={isSubmitting}
          >
            <Save size={18} />

            {isSubmitting
              ? "Saving..."
              : "Create Guide"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default AdminAddGuide;