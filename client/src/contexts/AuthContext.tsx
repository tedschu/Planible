import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { UserInfo } from "../types/types";
import { useNavigate } from "react-router-dom";

type AuthContextType = {
  userInfo: UserInfo;
  setUserInfo: React.Dispatch<React.SetStateAction<UserInfo>>;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState<UserInfo>({
    firstName: "",
    email: "",
    password: "",
    id: null,
    purchaserType: "none",
    freePlansGenerated: 0,
    plansPurchasedTotal: 0,
    plansRemainingCurrent: 0,
    subscriptionExpiresAt: null,
  });

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const logout = useCallback(async () => {
    try {
      await fetch("/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Error during logout:", error);
    }

    // Clear client state
    setIsLoggedIn(false);
    setUserInfo({
      firstName: "",
      email: "",
      password: "",
      id: null,
      purchaserType: "none",
      freePlansGenerated: 0,
      plansPurchasedTotal: 0,
      plansRemainingCurrent: 0,
      subscriptionExpiresAt: null,
    });

    navigate("/");
  }, [navigate]);

  const value = {
    userInfo,
    setUserInfo,
    isLoggedIn,
    setIsLoggedIn,

    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook for the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
