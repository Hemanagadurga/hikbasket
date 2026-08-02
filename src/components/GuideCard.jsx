import { ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";

function GuideCard({ guide }) {
  return (
    <article className="guide-card">
      <img
        src={guide.image}
        alt={guide.title}
        className="guide-card-image"
      />

      <div className="guide-card-content">
        <p className="guide-category">{guide.category}</p>

        <h3>{guide.title}</h3>

        <p>{guide.summary}</p>

        <div className="guide-card-footer">
          <span>
            <Clock size={16} />
            {guide.readTime}
          </span>

          <Link to={`/guides/${guide.slug}`}>
            Read guide
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default GuideCard;