import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRole }) {
  const location = useLocation();
  const token = localStorage.getItem("token");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    // If a normal user tries to access provider routes, redirect to discover
    if (user?.role === "USER") {
      return <Navigate to="/discover" replace />;
    }
    // If a provider tries to access user-only pages, redirect to provider hub
    if (user?.role === "PROVIDER") {
      return <Navigate to="/provider" replace />;
    }
  }

  return children;
}
