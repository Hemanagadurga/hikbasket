import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import CategoryCard from "../components/CategoryCard";
import GuideCard from "../components/GuideCard";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import categories from "../data/categories";
import guides from "../data/guides";
import products from "../data/products";

function Home() {
  const featuredProducts = products
    .filter((product) => product.featured)
    .slice(0, 4);

  return (
    <main>
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-hero-label">
            <Sparkles size={16} />
            Smart product recommendations
          </p>

          <h1>
            Choose better products with confidence.
          </h1>

          <p className="home-hero-description">
            Smart reviews, clear comparisons and useful buying guides
            to help you make better decisions.
          </p>

          <div className="home-hero-actions">
            <Link to="/categories" className="home-primary-button">
              Explore now
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="home-hero-search">
            <SearchBar placeholder="Search laptops, keyboards, toys..." />
          </div>

          <div className="home-hero-points">
            <span>
              <ShieldCheck size={17} />
              Honest reviews
            </span>

            <span>✓ Easy comparisons</span>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="hero-product-background"></div>

          <img
            src={products[1].image}
            alt="Computer keyboard"
            className="home-hero-keyboard"
          />

          <img
            src={products[2].image}
            alt="Headphones"
            className="home-hero-headphones"
          />

          <img
            src={products[0].image}
            alt="Wireless mouse"
            className="home-hero-mouse"
          />
        </div>
      </section>

      <section className="home-content-section">
        <div className="home-section-heading">
          <div>
            <p className="home-small-label">Popular Categories</p>
            <h2>Explore products by category</h2>
          </div>

          <Link to="/categories">
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
            />
          ))}
        </div>
      </section>

      <section className="home-content-section">
        <div className="home-section-heading">
          <div>
            <p className="home-small-label">Top Picks</p>
            <h2>Featured Products</h2>
          </div>

          <Link to="/categories">
            Browse products
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>

      <section className="home-benefits">
        <div className="home-benefit">
          <span>✓</span>
          <div>
            <h3>Honest Reviews</h3>
            <p>Clear advantages and disadvantages.</p>
          </div>
        </div>

        <div className="home-benefit">
          <span>↔</span>
          <div>
            <h3>Detailed Comparisons</h3>
            <p>Compare products side by side.</p>
          </div>
        </div>

        <div className="home-benefit">
          <span>★</span>
          <div>
            <h3>Trusted Recommendations</h3>
            <p>Products selected for practical needs.</p>
          </div>
        </div>

        <div className="home-benefit">
          <span>✓</span>
          <div>
            <h3>Better Decisions</h3>
            <p>Save time and choose confidently.</p>
          </div>
        </div>
      </section>

      <section className="home-content-section">
        <div className="home-section-heading">
          <div>
            <p className="home-small-label">Buying Guides</p>
            <h2>Learn before you buy</h2>
          </div>

          <Link to="/guides">
            View all guides
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="guide-grid">
          {guides.map((guide) => (
            <GuideCard key={guide.id} guide={guide} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;