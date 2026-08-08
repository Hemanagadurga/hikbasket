import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Categories from "./pages/Categories";
import BuyingGuides from "./pages/BuyingGuides";
import GuideDetails from "./pages/GuideDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";
import SearchResults from "./pages/SearchResults";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Compare from "./pages/Compare";

import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import UserProfile from "./pages/UserProfile";

import Login from "./pages/Login";

import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminAddProduct from "./pages/AdminAddProduct";
import AdminEditProduct from "./pages/AdminEditProduct";
import AdminCategories from "./pages/AdminCategories";
import AdminBrands from "./pages/AdminBrands";
import AdminDeals from "./pages/AdminDeals";
import AdminGuides from "./pages/AdminGuides";
import AdminAddGuide from "./pages/AdminAddGuide";
import AdminEditGuide from "./pages/AdminEditGuide";
import AdminReviews from "./pages/AdminReviews";
import NotFound from "./pages/NotFound";
import AdminImportProduct from "./pages/AdminImportProduct";
function App() {
  return (
    <div className="app">
      <Navbar />

      <Routes>
        {/* =========================
            PUBLIC WEBSITE
        ========================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/categories"
          element={<Categories />}
        />
        <Route
  path="/category/:categorySlug"
  element={<Categories />}
/>

        <Route
          path="/guides"
          element={<BuyingGuides />}
        />

        <Route
          path="/guides/:slug"
          element={<GuideDetails />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/search"
          element={<SearchResults />}
        />

        <Route
          path="/wishlist"
          element={<Wishlist />}
        />

        <Route
          path="/compare"
          element={<Compare />}
        />

        <Route
          path="/product/:productSlug"
          element={<ProductDetails />}
        />

        {/* =========================
            CUSTOMER ACCOUNT
        ========================= */}

        <Route
          path="/login"
          element={<UserLogin />}
        />

        <Route
          path="/register"
          element={<UserRegister />}
        />

        <Route
          path="/account"
          element={<UserProfile />}
        />

        {/* =========================
            ADMIN LOGIN
        ========================= */}

        <Route
          path="/admin/login"
          element={<Login />}
        />

        {/* =========================
            ADMIN DASHBOARD
        ========================= */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN PRODUCTS
        ========================= */}

        <Route
          path="/admin/products"
          element={
            <ProtectedRoute>
              <AdminProducts />
            </ProtectedRoute>
          }
        />
<Route
  path="/admin/products/import"
  element={
    <ProtectedRoute>
      <AdminImportProduct />
    </ProtectedRoute>
  }
/>
        <Route
          path="/admin/products/add"
          element={
            <ProtectedRoute>
              <AdminAddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/products/edit/:productId"
          element={
            <ProtectedRoute>
              <AdminEditProduct />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN CATEGORIES
        ========================= */}

        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute>
              <AdminCategories />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN BRANDS
        ========================= */}

        <Route
          path="/admin/brands"
          element={
            <ProtectedRoute>
              <AdminBrands />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN DEALS
        ========================= */}

        <Route
          path="/admin/deals"
          element={
            <ProtectedRoute>
              <AdminDeals />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN BUYING GUIDES
        ========================= */}

        <Route
          path="/admin/guides"
          element={
            <ProtectedRoute>
              <AdminGuides />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/guides/add"
          element={
            <ProtectedRoute>
              <AdminAddGuide />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/guides/edit/:guideId"
          element={
            <ProtectedRoute>
              <AdminEditGuide />
            </ProtectedRoute>
          }
        />

        {/* =========================
            ADMIN REVIEWS
        ========================= */}

        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute>
              <AdminReviews />
            </ProtectedRoute>
          }
        />
        <Route
  path="*"
  element={<NotFound />}
/>
      </Routes>

      <Footer />
    </div>
  );
}

export default App;