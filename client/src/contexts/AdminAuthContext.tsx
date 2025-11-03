import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  // useEffect,
} from "react";
import { useNavigate } from "react-router-dom";

type AdminUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

type AdminAuthContextType = {
  isAdminLoggedIn: boolean;
  adminUser: AdminUser | null;
  isLoading: boolean;
  setIsAdminLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  setAdminUser: React.Dispatch<React.SetStateAction<AdminUser | null>>;
  logout: () => void;
  // checkAdminAuth: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined
);

type AdminAuthProviderProps = {
  children: ReactNode;
};

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const navigate = useNavigate();
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  // @ts-ignore
  const [isLoading, setIsLoading] = useState(true);

  // // Check if admin is already logged in (on app load)
  // const checkAdminAuth = useCallback(async () => {
  //   try {
  //     const response = await fetch("/admin/auth/me", {
  //       method: "GET",
  //       credentials: "include",
  //       headers: {
  //         "Content-type": "application/json",
  //       },
  //     });

  //     if (response.ok) {
  //       const userData = await response.json();
  //       setAdminUser({
  //         id: userData.id,
  //         firstName: userData.first_name,
  //         lastName: userData.last_name,
  //         email: userData.email,
  //         role: userData.role,
  //       });
  //       setIsAdminLoggedIn(true);
  //     } else {
  //       setIsAdminLoggedIn(false);
  //       setAdminUser(null);
  //       const errorData = await response.json();
  //       console.log(errorData);
  //     }
  //   } catch (error) {
  //     console.error("Error checking admin auth:", error);
  //     setIsAdminLoggedIn(false);
  //     setAdminUser(null);

  //     navigate("/admin/plans");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // }, []);

  // Logout function
  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Error during admin logout:", error);
    }

    // Clear admin state
    setIsAdminLoggedIn(false);
    setAdminUser(null);

    // Redirect to admin login
    navigate("/admin");
  }, [navigate]);

  // Check auth on mount
  // useEffect(() => {
  //   checkAdminAuth();
  // }, [checkAdminAuth]);

  const value = {
    isAdminLoggedIn,
    adminUser,
    isLoading,
    setIsAdminLoggedIn,
    setAdminUser,
    logout,
    // checkAdminAuth,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

// Custom hook for the admin auth context
export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}
