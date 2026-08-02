import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  Save,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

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
  readTime: "",
  featured: false,
};

function AdminEditGuide() {
  const navigate = useNavigate();
  const { guideId } = useParams();

  const [formData, setFormData] =
    useState(initialFormData);

  const [loading, setLoading] =
    useState(true);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    const fetchGuide = async () => {
      try {
        setLoading(true);

        const response = await api.get(
          `/guides/${guideId}`
        );

        const guide = response.data.guide;

        setFormData({
          title: guide.title || "",
          slug: guide.slug || "",
          category: guide.category || "",
          summary: guide.summary || "",
          content: guide.content || "",
          image: guide.image || "",
          readTime:
            guide.readTime || "5 min read",
          featured: Boolean(
            guide.featured
          ),
        });
      } catch (error) {
        console.error(
          "Unable to load guide:",
          error
        );

        setMessage(
          error.response?.data?.message ||
            "Unable to load buying guide."
        );
      } finally {
        setLoading(false);
      }
    };

    if (guideId) {
      fetchGuide();
    }
  }, [guideId]);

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

    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setMessage("");

      await api.put(
        `/guides/${guideId}`,
        formData
      );

      setMessage(
        "Buying guide updated successfully."
      );

      setTimeout(() => {
        navigate("/admin/guides");
      }, 800);
    } catch (error) {
      console.error(
        "Unable to update guide:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to update buying guide."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-guide-form-page">
        <div className="admin-guide-form-container">
          Loading guide...
        </div>
      </main>
    );
  }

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
          <h1>Edit Buying Guide</h1>

          <p>
            Update the guide content and details.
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
              ? "Updating..."
              : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default AdminEditGuide;