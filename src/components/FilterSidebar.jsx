function FilterSidebar({
  categories = [],
  selectedCategory = "all",
  onCategoryChange = () => {},

  priceOptions = [],
  selectedPrices = [],
  onPriceChange = () => {},

  brands = [],
  selectedBrands = [],
  onBrandChange = () => {},

  minimumRating = 0,
  selectedRating,
  onRatingChange = () => {},
}) {
  const activeRating =
    selectedRating !== undefined ? selectedRating : minimumRating;

  return (
    <aside className="products-filter-sidebar">
      {categories.length > 0 && (
        <div className="products-filter-section">
          <h3>Category</h3>

          <div className="products-category-options">
            {categories.map((category) => {
              const categoryValue =
                typeof category === "string"
                  ? category
                  : category.slug || category.categorySlug || category.name;

              const categoryName =
                typeof category === "string"
                  ? category
                  : category.name || categoryValue;

              return (
                <button
                  type="button"
                  key={categoryValue}
                  className={
                    selectedCategory === categoryValue ? "active" : ""
                  }
                  onClick={() => onCategoryChange(categoryValue)}
                >
                  {categoryName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {priceOptions.length > 0 && (
        <div className="products-filter-section">
          <h3>Price Range</h3>

          <div className="products-checkbox-list">
            {priceOptions.map((option) => (
              <label key={option.id}>
                <input
                  type="checkbox"
                  checked={selectedPrices.includes(option.id)}
                  onChange={() => onPriceChange(option.id)}
                />

                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {brands.length > 0 && (
        <div className="products-filter-section">
          <h3>Brand</h3>

          <div className="products-checkbox-list">
            {brands.map((brand) => (
              <label key={brand}>
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onBrandChange(brand)}
                />

                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="products-filter-section">
        <h3>Rating</h3>

        <div className="products-rating-options">
          {[4, 3, 2, 1].map((rating) => (
            <label key={rating}>
              <input
                type="radio"
                name="minimum-rating"
                checked={Number(activeRating) === rating}
                onChange={() => onRatingChange(rating)}
              />

              <span className="products-rating-stars">
                {"★".repeat(rating)}
                {"☆".repeat(5 - rating)}
              </span>

              <span>& above</span>
            </label>
          ))}

          <button
            type="button"
            className={Number(activeRating) === 0 ? "active" : ""}
            onClick={() => onRatingChange(0)}
          >
            Clear rating
          </button>
        </div>
      </div>
    </aside>
  );
}

export default FilterSidebar;