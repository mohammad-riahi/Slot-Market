import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole, requireCompanyAdmin = false }) {
  const { user, token } = useAuth();

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (requireCompanyAdmin && !user.isCompanyAdmin) {
    return <Navigate to="/" replace />;
  }

  const userRoles = user.roles || [];

  if (allowedRole && !userRoles.includes(allowedRole)) {
    if (userRoles.includes("FEEDER")) {
      return <Navigate to="/feeder" replace />;
    }

    if (userRoles.includes("LINE_AGENT")) {
      return <Navigate to="/agent" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
