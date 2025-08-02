import { useAdminAuth } from "../contexts/AdminAuthContext";
import { Navigate } from "react-router-dom";

import { ReactNode } from "react";

function AdminProtectedRoutes({ children }: { children: ReactNode }) {
  const { isAdminLoggedIn } = useAdminAuth();
  // const location = useLocation();

  if (!isAdminLoggedIn) {
    // Redirect to login with the current location so we can redirect back after login
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default AdminProtectedRoutes;
