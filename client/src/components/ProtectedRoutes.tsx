import { useAuth } from "../contexts/AuthContext";
import { Navigate, useLocation } from "react-router-dom";

import { ReactNode } from "react";

function ProtectedRoutes({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    // Redirect to login with the current location so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoutes;
