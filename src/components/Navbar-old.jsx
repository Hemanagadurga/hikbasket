import { useState } from "react";
import {
  Heart,
  Menu,
  Scale,
  ShoppingBasket,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import SearchBar from "./SearchBar";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const getNavLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <ShoppingBasket size={23} />
          </span>

          <span>HikBasket</span>
        </Link>

        <nav className={menuOpen ? "nav-menu open" : "nav-menu"}>
          <NavLink
            to="/"
            end
            className={getNavLinkClass}
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/categories"
            className={getNavLinkClass}
            onClick={closeMenu}
          >
            Categories
          </NavLink>

          <NavLink
            to="/guides"
            className={getNavLinkClass}
            onClick={closeMenu}
          >
            Buying Guides
          </NavLink>

          <NavLink
            to="/compare"
            className={getNavLinkClass}
            onClick={closeMenu}
          >
            Compare
          </NavLink>

          <NavLink
            to="/about"
            className={getNavLinkClass}
            onClick={closeMenu}
          >
            About Us
          </NavLink>
        </nav>

        <div className="navbar-search">
          <SearchBar />
        </div>

        <div className="navbar-actions">
          <Link to="/wishlist" aria-label="Open wishlist">
            <Heart size={21} />
          </Link>

          <Link to="/compare" aria-label="Open comparison page">
            <Scale size={21} />
          </Link>

          <button
            type="button"
            className="mobile-menu-button"
            aria-label="Open navigation menu"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;