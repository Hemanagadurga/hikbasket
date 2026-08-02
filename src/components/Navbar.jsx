import {
  Bell,
  Heart,
  Menu,
  Scale,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";
import { useUserAuth } from "../context/UserAuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] =
    useState(false);

  const navigate = useNavigate();

  const { wishlist } =
    useWishlist();

  const { compareItems } =
    useCompare();

  const {
    customer,
    isUserAuthenticated,
    logoutUser,
  } = useUserAuth();

  const navClass = ({ isActive }) =>
    isActive
      ? "site-nav-link active"
      : "site-nav-link";

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logoutUser();
    closeMenu();
    navigate("/");
  };

  return (
    <header className="site-navbar">
      <div className="site-navbar-container">
        {/* LOGO */}

        <Link
          to="/"
          className="site-logo"
          onClick={closeMenu}
        >
          <span className="site-logo-icon">
            <ShoppingBag size={21} />
          </span>

          <span>HikBasket</span>
        </Link>

        {/* MAIN NAVIGATION */}

        <nav
          className={
            menuOpen
              ? "site-nav open"
              : "site-nav"
          }
        >
          <NavLink
            to="/"
            end
            className={navClass}
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/categories"
            className={navClass}
            onClick={closeMenu}
          >
            Categories
          </NavLink>

          <NavLink
            to="/guides"
            className={navClass}
            onClick={closeMenu}
          >
            Buying Guides
          </NavLink>

          <NavLink
            to="/compare"
            className={navClass}
            onClick={closeMenu}
          >
            Compare
          </NavLink>

          <NavLink
            to="/about"
            className={navClass}
            onClick={closeMenu}
          >
            About Us
          </NavLink>

          <NavLink
            to="/contact"
            className={navClass}
            onClick={closeMenu}
          >
            Contact
          </NavLink>
        </nav>

        {/* ACTIONS */}

        <div className="site-navbar-actions">
          {/* WISHLIST */}

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="navbar-icon-link"
            onClick={closeMenu}
          >
            <Heart size={21} />

            {wishlist.length > 0 && (
              <span className="navbar-count">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* COMPARE */}

          <Link
            to="/compare"
            aria-label="Compare"
            className="navbar-icon-link"
            onClick={closeMenu}
          >
            <Scale size={21} />

            {compareItems.length > 0 && (
              <span className="navbar-count">
                {compareItems.length}
              </span>
            )}
          </Link>

          {/* NOTIFICATIONS */}

          <button
            type="button"
            aria-label="Notifications"
          >
            <Bell size={21} />
          </button>

          {/* CUSTOMER ACCOUNT */}

{isUserAuthenticated ? (
  <div className="navbar-user">
    <button
      type="button"
      className="navbar-profile-button"
      onClick={() => {
        closeMenu();
        navigate("/account");
      }}
      aria-label="My Account"
    >
      <User size={20} />

      <span className="navbar-user-name">
        Hi, {customer?.name}
      </span>
    </button>

    <button
      type="button"
      className="navbar-logout-button"
      onClick={handleLogout}
    >
      Logout
    </button>
  </div>
) : (
  <button
    type="button"
    className="navbar-account-button"
    aria-label="Login"
    onClick={() => {
      closeMenu();
      navigate("/login");
    }}
  >
    <User size={20} />
  </button>
)}

          {/* MOBILE MENU */}

          <button
            type="button"
            className="site-menu-button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() =>
              setMenuOpen(
                (current) => !current
              )
            }
          >
            {menuOpen ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;