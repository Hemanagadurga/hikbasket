import { Star } from "lucide-react";

function RatingStars({ rating = 0, reviews }) {
  const roundedRating = Math.round(rating);

  return (
    <div className="rating-stars">
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= roundedRating ? "currentColor" : "none"}
          />
        ))}
      </div>

      <span>{rating}</span>

      {reviews !== undefined && (
        <span className="review-count">({reviews})</span>
      )}
    </div>
  );
}

export default RatingStars;