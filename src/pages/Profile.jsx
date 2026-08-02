import { LogOut, Mail, User } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <main className="profile-page">
      <section className="profile-card">
        <div className="profile-avatar">
          <User size={38} />
        </div>

        <p className="section-label">My account</p>
        <h1>{user.name}</h1>

        <div className="profile-information">
          <div className="profile-information-row">
            <User size={20} />

            <div>
              <span>Full name</span>
              <strong>{user.name}</strong>
            </div>
          </div>

          <div className="profile-information-row">
            <Mail size={20} />

            <div>
              <span>Email address</span>
              <strong>{user.email}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="profile-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </section>
    </main>
  );
}

export default Profile;