import {
  BarChart3,
  Package,
  FolderTree,
  Tags,
  BadgePercent,
  BookOpen,
  MessageSquare,
  Users,
  Settings,
  Plus,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "./../styles/admin-dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [guides, setGuides] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] =
    useState("");

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        // Load products and guides together
        const [
          productsResponse,
          guidesResponse,
        ] = await Promise.all([
          api.get("/products"),
          api.get("/guides"),
        ]);

        // Products
        const productData = Array.isArray(
          productsResponse.data
        )
          ? productsResponse.data
          : productsResponse.data.products || [];

        // Guides
        const guideData = Array.isArray(
          guidesResponse.data
        )
          ? guidesResponse.data
          : guidesResponse.data.guides || [];

        setProducts(productData);
        setGuides(guideData);
      } catch (error) {
        console.error(
          "Dashboard data error:",
          error
        );

        setErrorMessage(
          error.response?.data?.message ||
            "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const dashboardStats = useMemo(() => {
    const uniqueCategories = new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    );

    const uniqueBrands = new Set(
      products
        .map((product) => product.brand)
        .filter(Boolean)
    );

    const featuredProducts = products.filter(
      (product) =>
        product.featured === true
    ).length;

    const inStockProducts = products.filter(
      (product) => {
        return (
          product.stock === true ||
          product.stock === "In Stock" ||
          product.stock === "in-stock"
        );
      }
    ).length;

    const outOfStockProducts =
      products.length - inStockProducts;

    const totalPrice = products.reduce(
      (sum, product) => {
        return (
          sum + Number(product.price || 0)
        );
      },
      0
    );

    const averagePrice =
      products.length > 0
        ? Math.round(
            totalPrice / products.length
          )
        : 0;

    return {
      totalProducts: products.length,
      totalCategories:
        uniqueCategories.size,
      totalBrands: uniqueBrands.size,
      featuredProducts,
      inStockProducts,
      outOfStockProducts,
      averagePrice,

      // Real MongoDB guide count
      totalGuides: guides.length,
    };
  }, [products, guides]);

  // ==========================================
  // DASHBOARD CARDS
  // ==========================================

  const cards = [
    {
      title: "Products",
      value: dashboardStats.totalProducts,
      icon: <Package size={28} />,
      path: "/admin/products",
    },

    {
      title: "Categories",
      value: dashboardStats.totalCategories,
      icon: <FolderTree size={28} />,
      path: null,
    },

    {
      title: "Brands",
      value: dashboardStats.totalBrands,
      icon: <Tags size={28} />,
      path: null,
    },

    {
      title: "Featured Products",
      value:
        dashboardStats.featuredProducts,
      icon: <BadgePercent size={28} />,
      path: null,
    },

    {
      title: "In Stock",
      value:
        dashboardStats.inStockProducts,
      icon: <Package size={28} />,
      path: null,
    },

    {
      title: "Out of Stock",
      value:
        dashboardStats.outOfStockProducts,
      icon: <Package size={28} />,
      path: null,
    },

    {
      title: "Average Price",
      value: `₹${dashboardStats.averagePrice.toLocaleString(
        "en-IN"
      )}`,
      icon: <BarChart3 size={28} />,
      path: null,
    },

    {
      title: "Buying Guides",
      value: dashboardStats.totalGuides,
      icon: <BookOpen size={28} />,
      path: "/admin/guides",
    },
  ];

  // ==========================================
  // SIDEBAR MENU
  // ==========================================

  const menu = [
    {
      title: "Dashboard",
      icon: <BarChart3 size={20} />,
      path: "/admin",
    },

    {
      title: "Products",
      icon: <Package size={20} />,
      path: "/admin/products",
    },

    {
  title: "Categories",
  icon: <FolderTree size={20} />,
  path: "/admin/categories",
},

   {
  title: "Brands",
  icon: <Tags size={20} />,
  path: "/admin/brands",
},

   {
  title: "Deals",
  icon: <BadgePercent size={20} />,
  path: "/admin/deals",
},

    {
      title: "Buying Guides",
      icon: <BookOpen size={20} />,
      path: "/admin/guides",
    },

    {
  title: "Reviews",
  icon: <MessageSquare size={20} />,
  path: "/admin/reviews",
},

    {
      title: "Users",
      icon: <Users size={20} />,
      path: null,
    },

    {
      title: "Settings",
      icon: <Settings size={20} />,
      path: null,
    },
  ];

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleNavigation = (path) => {
    if (path) {
      navigate(path);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="admin-page">
      <div className="admin-container">

        {/* SIDEBAR */}

        <aside className="admin-sidebar">
          <h2>HikBasket Admin</h2>

          <ul>
            {menu.map((item) => (
              <li
                key={item.title}
                className={
                  item.path
                    ? "admin-menu-active"
                    : "admin-menu-disabled"
                }
                onClick={() =>
                  handleNavigation(
                    item.path
                  )
                }
              >
                {item.icon}

                <span>
                  {item.title}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        {/* MAIN CONTENT */}

        <section className="admin-content">

          <div className="admin-header">
            <div>
              <h1>Dashboard</h1>

              <p>
                Welcome to the HikBasket
                Admin Panel.
              </p>
            </div>

            <button
              type="button"
              className="add-product-btn"
              onClick={() =>
                navigate(
                  "/admin/products/add"
                )
              }
            >
              <Plus size={18} />

              Add Product
            </button>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="dashboard-message">
              <p>
                Loading dashboard data...
              </p>
            </div>
          )}

          {/* ERROR */}

          {errorMessage && (
            <div className="dashboard-error">
              <p>
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
              >
                Try Again
              </button>
            </div>
          )}

          {/* DASHBOARD */}

          {!loading &&
            !errorMessage && (
              <>
                <div className="dashboard-cards">

                  {cards.map((card) => (
                    <button
                      type="button"
                      className={`dashboard-card ${
                        card.path
                          ? "dashboard-card-clickable"
                          : ""
                      }`}
                      key={card.title}
                      onClick={() =>
                        handleNavigation(
                          card.path
                        )
                      }
                    >
                      <div className="dashboard-card-icon">
                        {card.icon}
                      </div>

                      <h3>
                        {card.value}
                      </h3>

                      <p>
                        {card.title}
                      </p>
                    </button>
                  ))}

                </div>

                {/* RECENT ACTIVITY */}

                <div className="recent-section">
                  <h2>
                    Recent Activity
                  </h2>

                  <div className="activity-box">
                    <p>
                      ✅ MongoDB Atlas
                      integration completed.
                    </p>

                    <p>
                      ✅ Product CRUD
                      operations completed.
                    </p>

                    <p>
                      ✅ Cloudinary image
                      upload completed.
                    </p>

                    <p>
                      ✅ Reviews connected
                      to MongoDB.
                    </p>

                    <p>
                      ✅ Buying Guides CRUD
                      completed.
                    </p>

                    <p>
                      ✅ Dashboard statistics
                      connected to MongoDB.
                    </p>
                  </div>
                </div>
              </>
            )}
        </section>
      </div>
    </main>
  );
}

export default AdminDashboard;