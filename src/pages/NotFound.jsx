import {
  ArrowLeft,
  Home,
  SearchX,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import "../styles/not-found.css";

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="not-found-page">
      <section className="not-found-card">
        <div className="not-found-icon">
          <SearchX size={44} />
        </div>

        <p className="not-found-code">
          404
        </p>

        <h1>Page not found</h1>

        <p className="not-found-message">
          The page you are looking for may have been moved,
          deleted, or the address may be incorrect.
        </p>

        <div className="not-found-actions">
          <Link
            to="/"
            className="not-found-home-button"
          >
            <Home size={18} />
            Go to Home
          </Link>

          <button
            type="button"
            className="not-found-back-button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>
      </section>
    </main>
  );
}

export default NotFound;