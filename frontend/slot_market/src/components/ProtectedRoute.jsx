import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole }) {
  const { user, token } = useAuth();

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // in below condition we ask the app to check if user role was not one of the specified roles for this route enter below conditions to navigate it to login page
  if (user.role !== allowedRole) {
    if (user.role === "FEEDER") {
      return <Navigate to="/feeder" replace />;
    }

    if (user.role === "LINE_AGENT") {
      return <Navigate to="/agent" replace />;
    }

    return <Navigate to="/login" replace />;
  }
  // showing children pages below
  return <Outlet />;
}

export default ProtectedRoute;
