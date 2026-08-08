import {
  Heart,
  ShoppingBag,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        {/* =====================================
            BRAND
        ===================================== */}

        <div className="footer-brand">

          <Link
            to="/"
            className="footer-logo"
          >
            <span className="footer-logo-icon">
              <ShoppingBag size={21} />
            </span>

            <span>
              HikBasket
            </span>
          </Link>

          <p>
            Smart reviews. Real comparisons.
            Better choices for everyone.
          </p>

          <div className="footer-socials">

            <a
              href="#"
              aria-label="LinkedIn"
            >
              in
            </a>

            <a
              href="#"
              aria-label="X"
            >
              X
            </a>

            <a
              href="#"
              aria-label="Instagram"
            >
              IG
            </a>

            <a
              href="#"
              aria-label="YouTube"
            >
              YT
            </a>

          </div>

        </div>

        {/* =====================================
            EXPLORE
        ===================================== */}

        <div className="footer-column">

          <h3>
            Explore
          </h3>

          <Link to="/">
            Home
          </Link>

          <Link to="/categories">
            Categories
          </Link>

          <Link to="/guides">
            Buying Guides
          </Link>

          <Link to="/compare">
            Compare
          </Link>

          <Link to="/wishlist">
            Wishlist
          </Link>

        </div>

        {/* =====================================
            COMPANY
        ===================================== */}

        <div className="footer-column">

          <h3>
            Company
          </h3>

          <Link to="/about">
            About Us
          </Link>

          <Link to="/contact">
            Contact
          </Link>

        </div>

        {/* =====================================
            ACCOUNT
        ===================================== */}

        <div className="footer-column">

          <h3>
            Account
          </h3>

          <Link to="/login">
            Login
          </Link>

          <Link to="/register">
            Create Account
          </Link>

          <Link to="/account">
            My Account
          </Link>

        </div>

      </div>

      {/* =====================================
          BOTTOM
      ===================================== */}

      <div className="footer-bottom">

        <span>
          © {new Date().getFullYear()} HikBasket.
          All rights reserved.
        </span>

        <span className="footer-made-with">
          Built with
          <Heart
            size={14}
            fill="currentColor"
          />
          for smarter choices
        </span>

      </div>

    </footer>
  );
}

export default Footer;