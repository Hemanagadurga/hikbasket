import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import api from "../services/api";
import "../styles/guide-details.css";

function GuideDetails() {
  const { slug } = useParams();

  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchGuide = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await api.get(
          `/guides/slug/${slug}`
        );

        setGuide(response.data.guide);
      } catch (error) {
        console.error(
          "Unable to load guide:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load this buying guide."
        );
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchGuide();
    }
  }, [slug]);

  if (loading) {
    return (
      <main className="page-container">
        <p>Loading guide...</p>
      </main>
    );
  }

  if (errorMessage || !guide) {
    return (
      <main className="empty-page">
        <h1>Guide not found</h1>

        <p>{errorMessage}</p>

        <Link
          to="/guides"
          className="primary-button"
        >
          Back to Buying Guides
        </Link>
      </main>
    );
  }

  return (
    <main className="page-container">
      <section className="guide-details-page">
        <Link
          to="/guides"
          className="guide-back-link"
        >
          <ArrowLeft size={18} />
          Back to Buying Guides
        </Link>

        <div className="guide-details-header">
          <p className="section-label">
            {guide.category}
          </p>

          <h1>{guide.title}</h1>

          <p>{guide.summary}</p>

          <span>
            {guide.readTime || "5 min read"}
          </span>
        </div>

        {guide.image && (
          <img
            src={guide.image}
            alt={guide.title}
            className="guide-details-image"
          />
        )}

        <article className="guide-details-content">
          {guide.content
            .split("\n")
            .filter((paragraph) =>
              paragraph.trim()
            )
            .map((paragraph, index) => (
              <p key={index}>
                {paragraph}
              </p>
            ))}
        </article>
      </section>
    </main>
  );
}

export default GuideDetails;