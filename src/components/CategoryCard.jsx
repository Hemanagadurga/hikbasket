import { Link } from "react-router-dom";

const categoryImages = {
  "computer-accessories":
    "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80",
  electronics:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80",
  "kids-learning-products":
    "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=500&q=80",
  "home-office":
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=500&q=80",
};

function CategoryCard({ category }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="hik-category-card"
    >
      <div className="hik-category-image">
        <img
          src={categoryImages[category.slug]}
          alt={category.name}
        />
      </div>

      <h3>{category.name}</h3>

      <p>{category.description}</p>
    </Link>
  );
}

export default CategoryCard;