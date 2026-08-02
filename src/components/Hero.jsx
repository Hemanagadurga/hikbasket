function Hero() {
  return (
    <section className="hero" id="home">
      <p className="small-title">SMART PRODUCT DISCOVERY</p>

      <h2>
        Choose better products
        <br />
        with confidence.
      </h2>

      <p className="hero-description">
        HikBasket helps you discover useful products through simple
        comparisons, honest reviews and practical buying guides.
      </p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search laptops, keyboards, toys..."
        />
        <button type="button">Search</button>
      </div>
    </section>
  );
}

export default Hero;