function Categories() {
  return (
    <section className="categories" id="categories">
      <div className="section-heading">
        <p>EXPLORE</p>
        <h2>Featured Categories</h2>
      </div>

      <div className="category-grid">
        <article className="category-card">
          <span className="category-icon">💻</span>
          <h3>Computer Accessories</h3>
          <p>Mouse, keyboards, storage devices and useful desk products.</p>
          <button type="button">Explore category</button>
        </article>

        <article className="category-card">
          <span className="category-icon">🎧</span>
          <h3>Electronics</h3>
          <p>Earbuds, chargers, power banks and everyday smart devices.</p>
          <button type="button">Explore category</button>
        </article>

        <article className="category-card">
          <span className="category-icon">🧩</span>
          <h3>Kids Learning Products</h3>
          <p>Educational toys, puzzles, drawing kits and learning tools.</p>
          <button type="button">Explore category</button>
        </article>
      </div>
    </section>
  );
}

export default Categories;