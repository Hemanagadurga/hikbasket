import { Navigate } from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const {
    isAuthenticated,
    authLoading,
  } = useAuth();

  if (authLoading) {
    return (
      <div>
        Loading admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;