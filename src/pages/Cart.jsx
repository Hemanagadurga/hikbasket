import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  if (cartItems.length === 0) {
    return (
      <main className="empty-page">
        <ShoppingBag size={54} />

        <h1>Your cart is empty</h1>

        <p>
          Add products to your cart and they will appear here.
        </p>

        <Link to="/categories" className="primary-button">
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="page-container cart-page">
      <div className="cart-heading">
        <div>
          <p className="section-label">Shopping cart</p>
          <h1>Your selected products</h1>
          <p>
            {totalItems} item{totalItems !== 1 ? "s" : ""} in your cart
          </p>
        </div>

        <button
          type="button"
          className="clear-cart-button"
          onClick={clearCart}
        >
          <Trash2 size={18} />
          Clear cart
        </button>
      </div>

      <div className="cart-layout">
        <section className="cart-items-list">
          {cartItems.map((item) => (
            <article className="cart-item-card" key={item.id}>
              <Link
                to={`/product/${item.slug}`}
                className="cart-item-image"
              >
                <img src={item.image} alt={item.name} />
              </Link>

              <div className="cart-item-content">
                <p className="cart-item-category">
                  {item.category}
                </p>

                <Link
                  to={`/product/${item.slug}`}
                  className="cart-item-name"
                >
                  {item.name}
                </Link>

                <p className="cart-item-brand">
                  Brand: {item.brand}
                </p>

                <strong className="cart-item-price">
                  {formatPrice(item.price)}
                </strong>

                <div className="cart-item-actions">
                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.id)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={17} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.id)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={17} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="remove-cart-button"
                    onClick={() => removeFromCart(item.id)}
                  >
                    <Trash2 size={17} />
                    Remove
                  </button>
                </div>
              </div>

              <strong className="cart-item-subtotal">
                {formatPrice(item.price * item.quantity)}
              </strong>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <p className="section-label">Order summary</p>
          <h2>Cart total</h2>

          <div className="cart-summary-row">
            <span>Total items</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="cart-summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <div className="cart-summary-row">
            <span>Delivery</span>
            <strong>Calculated by seller</strong>
          </div>

          <div className="cart-summary-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <button
  type="button"
  className="checkout-button"
  onClick={() => navigate("/checkout")}
>
  Proceed to checkout
</button>

          <p className="cart-affiliate-note">
            HikBasket is an affiliate product discovery website.
            Final purchase and payment will happen on the seller's
            website.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default Cart;