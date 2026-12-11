import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
  const location = useLocation();
  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("eventease-current-user") || "null");
  } catch {
    localStorage.removeItem("eventease-current-user");
  }

  if (!currentUser?.email || typeof currentUser.email !== "string") {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
