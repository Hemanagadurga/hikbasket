import {
  LogOut,
  Mail,
  User,
} from "lucide-react";

import {
  Link,
  Navigate,
} from "react-router-dom";

import {
  useUserAuth,
} from "../context/UserAuthContext";

import "../styles/user-profile.css";

function UserProfile() {
  const {
    customer,
    logoutUser,
    isUserAuthenticated,
    authLoading,
  } = useUserAuth();

  // Wait until localStorage is checked
  if (authLoading) {
    return (
      <main className="user-profile-page">
        <div className="user-profile-card">
          <p>
            Loading your account...
          </p>
        </div>
      </main>
    );
  }

  // Redirect only AFTER auth check finishes
  if (!isUserAuthenticated) {
    return (
      <Navigate
  to="/login"
  replace
/>
    );
  }

  return (
    <main className="user-profile-page">
      <section className="user-profile-card">
        <div className="user-profile-avatar">
          <User size={34} />
        </div>

        <div className="user-profile-info">
          <p className="section-label">
            My Account
          </p>

          <h1>
            {customer?.name}
          </h1>

          <p>
            <Mail size={17} />
            {customer?.email}
          </p>
        </div>

        <div className="user-profile-actions">
          <Link
            to="/wishlist"
            className="primary-button"
          >
            My Wishlist
          </Link>

          <button
            type="button"
            className="secondary-button"
            onClick={logoutUser}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </section>
    </main>
  );
}

export default UserProfile;