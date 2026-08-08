import {
  Bell,
  Heart,
  Menu,
  Scale,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useWishlist,
} from "../context/WishlistContext";

import {
  useCompare,
} from "../context/CompareContext";

import {
  useUserAuth,
} from "../context/UserAuthContext";

import "../styles/navbar.css";

function Navbar() {
  const [
    menuOpen,
    setMenuOpen,
  ] = useState(false);

  const navigate =
    useNavigate();

  const location =
    useLocation();

  const {
    wishlist,
  } = useWishlist();

  const {
    compareItems,
  } = useCompare();

  const {
    customer,
    isUserAuthenticated,
    logoutUser,
  } = useUserAuth();

  // ========================================
  // CLOSE MENU AFTER ROUTE CHANGE
  // ========================================

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // ========================================
  // NAV LINK CLASS
  // ========================================

  const navClass = ({
    isActive,
  }) =>
    isActive
      ? "site-nav-link active"
      : "site-nav-link";

  // ========================================
  // CLOSE MENU
  // ========================================

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    logoutUser();

    closeMenu();

    navigate("/");
  };

  return (
    <header className="site-navbar">
      <div className="site-navbar-container">

        {/* ========================================
            LOGO
        ======================================== */}

        <Link
          to="/"
          className="site-logo"
          onClick={closeMenu}
        >
          <span className="site-logo-icon">
            <ShoppingBag
              size={21}
            />
          </span>

          <span className="site-logo-text">
            HikBasket
          </span>
        </Link>

        {/* ========================================
            DESKTOP NAVIGATION
        ======================================== */}

        <nav className="site-nav site-nav-desktop">
          <NavLink
            to="/"
            end
            className={navClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/categories"
            className={navClass}
          >
            Categories
          </NavLink>

          <NavLink
            to="/guides"
            className={navClass}
          >
            Buying Guides
          </NavLink>

          <NavLink
            to="/compare"
            className={navClass}
          >
            Compare
          </NavLink>

          <NavLink
            to="/about"
            className={navClass}
          >
            About Us
          </NavLink>

          <NavLink
            to="/contact"
            className={navClass}
          >
            Contact
          </NavLink>
        </nav>

        {/* ========================================
            RIGHT ACTIONS
        ======================================== */}

        <div className="site-navbar-actions">

          {/* WISHLIST */}

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="navbar-icon-link navbar-desktop-action"
          >
            <Heart
              size={21}
            />

            {wishlist.length >
              0 && (
              <span className="navbar-count">
                {
                  wishlist.length
                }
              </span>
            )}
          </Link>

          {/* COMPARE */}

          <Link
            to="/compare"
            aria-label="Compare"
            className="navbar-icon-link navbar-desktop-action"
          >
            <Scale
              size={21}
            />

            {compareItems.length >
              0 && (
              <span className="navbar-count">
                {
                  compareItems.length
                }
              </span>
            )}
          </Link>

          {/* NOTIFICATIONS */}

          <button
            type="button"
            aria-label="Notifications"
            className="navbar-desktop-action navbar-notification-button"
          >
            <Bell
              size={21}
            />
          </button>

          {/* ========================================
              ACCOUNT
          ======================================== */}

          {isUserAuthenticated ? (
            <div className="navbar-user navbar-desktop-user">

              <Link
                to="/profile"
                className="navbar-profile-button"
              >
                <User
                  size={20}
                />

                <span className="navbar-user-name">
                  {customer?.name
                    ? `Hi, ${customer.name}`
                    : "Profile"}
                </span>
              </Link>

              <button
                type="button"
                className="navbar-logout-button"
                onClick={
                  handleLogout
                }
              >
                Logout
              </button>

            </div>
          ) : (
            <Link
              to="/login"
              className="navbar-account-button"
              aria-label="Account"
            >
              <User
                size={21}
              />
            </Link>
          )}

          {/* ========================================
              MOBILE QUICK WISHLIST
          ======================================== */}

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="navbar-icon-link navbar-mobile-wishlist"
            onClick={
              closeMenu
            }
          >
            <Heart
              size={21}
            />

            {wishlist.length >
              0 && (
              <span className="navbar-count">
                {
                  wishlist.length
                }
              </span>
            )}
          </Link>

          {/* ========================================
              MOBILE MENU BUTTON
          ======================================== */}

          <button
            type="button"
            className="site-menu-button"
            aria-label={
              menuOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={
              menuOpen
            }
            onClick={() =>
              setMenuOpen(
                (current) =>
                  !current
              )
            }
          >
            {menuOpen ? (
              <X
                size={24}
              />
            ) : (
              <Menu
                size={24}
              />
            )}
          </button>
        </div>

        {/* ========================================
            MOBILE MENU
        ======================================== */}

        {menuOpen && (
          <div className="mobile-nav-panel">

            <nav className="mobile-nav-links">

              <NavLink
                to="/"
                end
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/categories"
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                Categories
              </NavLink>

              <NavLink
                to="/guides"
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                Buying Guides
              </NavLink>

              <NavLink
                to="/compare"
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                Compare
              </NavLink>

              <NavLink
                to="/about"
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                About Us
              </NavLink>

              <NavLink
                to="/contact"
                className={
                  navClass
                }
                onClick={
                  closeMenu
                }
              >
                Contact
              </NavLink>

            </nav>

            {/* MOBILE ACTIONS */}

            <div className="mobile-menu-divider" />

            <div className="mobile-menu-actions">

              <Link
                to="/wishlist"
                onClick={
                  closeMenu
                }
              >
                <Heart
                  size={19}
                />

                <span>
                  Wishlist
                </span>

                {wishlist.length >
                  0 && (
                  <strong>
                    {
                      wishlist.length
                    }
                  </strong>
                )}
              </Link>

              <Link
                to="/compare"
                onClick={
                  closeMenu
                }
              >
                <Scale
                  size={19}
                />

                <span>
                  Compare
                </span>

                {compareItems.length >
                  0 && (
                  <strong>
                    {
                      compareItems.length
                    }
                  </strong>
                )}
              </Link>

            </div>

            {/* MOBILE ACCOUNT */}

            <div className="mobile-menu-divider" />

            {isUserAuthenticated ? (
              <div className="mobile-account-section">

                <Link
                  to="/profile"
                  className="mobile-profile-link"
                  onClick={
                    closeMenu
                  }
                >
                  <User
                    size={20}
                  />

                  <div>
                    <span>
                      Account
                    </span>

                    <small>
                      {customer?.name ||
                        "Your profile"}
                    </small>
                  </div>
                </Link>

                <button
                  type="button"
                  className="mobile-logout-button"
                  onClick={
                    handleLogout
                  }
                >
                  Logout
                </button>

              </div>
            ) : (
              <Link
                to="/login"
                className="mobile-login-button"
                onClick={
                  closeMenu
                }
              >
                <User
                  size={19}
                />

                Login / Account
              </Link>
            )}

          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;