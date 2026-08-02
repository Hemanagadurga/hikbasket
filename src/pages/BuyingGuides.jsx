import { ArrowRight } from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";

import SearchBar from "../components/SearchBar";
import api from "../services/api";

function BuyingGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [activeFilter, setActiveFilter] =
    useState("All Guides");

  useEffect(() => {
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
        console.error(
          "Unable to load buying guides:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load buying guides."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchGuides();
  }, []);

  const guideFilters = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        guides
          .map((guide) => guide.category)
          .filter(Boolean)
      ),
    ];

    return ["All Guides", ...uniqueCategories];
  }, [guides]);

  const filteredGuides = useMemo(() => {
    if (activeFilter === "All Guides") {
      return guides;
    }

    return guides.filter(
      (guide) =>
        guide.category
          ?.toLowerCase()
          .trim() ===
        activeFilter.toLowerCase().trim()
    );
  }, [guides, activeFilter]);

  if (loading) {
    return (
      <main className="guides-page">
        <section className="guides-header">
          <h1>Buying Guides</h1>
          <p>Loading buying guides...</p>
        </section>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="guides-page">
        <section className="guides-header">
          <h1>Buying Guides</h1>

          <p>{errorMessage}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="guides-page">
      <section className="guides-header">
        <h1>Buying Guides</h1>

        <p>
          Helpful guides to help you make the best choices.
        </p>

        <div className="guides-search-wrapper">
          <SearchBar
            placeholder="Search buying guides..."
          />
        </div>

        <div className="guides-filter-pills">
          {guideFilters.map((filter) => (
            <button
              type="button"
              key={filter}
              className={
                activeFilter === filter
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveFilter(filter)
              }
            >
              {formatCategory(filter)}
            </button>
          ))}
        </div>
      </section>

      <section className="guides-list">
        {filteredGuides.length > 0 ? (
          filteredGuides.map((guide) => (
            <article
              className="guide-list-card"
              key={guide._id}
            >
              <img
                src={guide.image}
                alt={guide.title}
              />

              <div className="guide-list-content">
                <span className="guide-list-category">
                  {formatCategory(
                    guide.category
                  )}
                </span>

                <h2>{guide.title}</h2>

                <p>{guide.summary}</p>

                <span className="guide-read-time">
                  {guide.readTime ||
                    "5 min read"}
                </span>
              </div>

              <Link
                to={`/guides/${guide.slug}`}
                className="guide-read-link"
              >
                Read Guide
                <ArrowRight size={17} />
              </Link>
            </article>
          ))
        ) : (
          <div className="guides-empty">
            <h2>No guides found</h2>

            <p>
              More guides will be added soon.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

function formatCategory(category) {
  if (category === "Computer Accessories") {
    return "Accessories";
  }

  if (
    category === "Kids Learning Products"
  ) {
    return "Kids";
  }

  if (category === "All Guides") {
    return "All Guides";
  }

  return category;
}

export default BuyingGuides;