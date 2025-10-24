import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Plan,
  PlanShareData,
  RevisedPlan,
  AppState,
  StripeReturnValue,
  PlanType,
  CheckoutData,
} from "../types/types";

type AppContextType = {
  plan: Plan | null;
  setPlan: React.Dispatch<React.SetStateAction<Plan | null>>;
  showBadWordsAlert: boolean;
  setShowBadWordsAlert: React.Dispatch<React.SetStateAction<boolean>>;
  showAPIErrorMessage: boolean;
  setShowAPIErrorMessage: React.Dispatch<React.SetStateAction<boolean>>;
  planShareData: PlanShareData;
  setPlanShareData: React.Dispatch<React.SetStateAction<PlanShareData>>;
  isShareModalOpen: boolean;
  setIsShareModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  shouldRefreshPlans: boolean;
  setShouldRefreshPlans: React.Dispatch<React.SetStateAction<boolean>>;
  isEditModalOpen: boolean;
  setIsEditModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isAdminEditModalOpen: boolean;
  setIsAdminEditModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  revisedPlan: RevisedPlan | null;
  setRevisedPlan: React.Dispatch<React.SetStateAction<RevisedPlan | null>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  optedOut: boolean;
  setOptedOut: React.Dispatch<React.SetStateAction<boolean>>;
  showCheckoutModal: boolean;
  setShowCheckoutModal: React.Dispatch<React.SetStateAction<boolean>>;
  currentThumbnailArray: string[];
  setCurrentThumbnailArray: React.Dispatch<React.SetStateAction<string[]>>;
  checkoutData: CheckoutData;
  setCheckoutData: React.Dispatch<React.SetStateAction<CheckoutData>>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const [plan, setPlan] = useState<Plan | null>(null);
  // Shows BadWordsAlert component in question paths if a user types a "bad word"
  const [showBadWordsAlert, setShowBadWordsAlert] = useState(false);
  const [showAPIErrorMessage, setShowAPIErrorMessage] = useState(false);
  // To store plan_id and destination to help load the SharePlan component
  const [planShareData, setPlanShareData] = useState<PlanShareData>({
    planID: null,
    destination: "",
    second_destination: "",
    imageUrl: "",
  });

  // Context for revised plan data post-purchase
  const [revisedPlan, setRevisedPlan] = useState<RevisedPlan | null>(null);
  // Governs whether the SharePlan modal is open, for a user to share a plan with other users
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  // Governs whether the editPlan modal is open, allowing a user to revise a plan that they created (once)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  // Governs whether to re-render plans after a user shares plans
  // (e.g. will render the emails they just shared with)
  const [isAdminEditModalOpen, setIsAdminEditModalOpen] = useState(false);
  const [shouldRefreshPlans, setShouldRefreshPlans] = useState(false);
  // loading state (ex. for api calls in question flow)
  const [isLoading, setIsLoading] = useState(false);
  // Governs load state of the Results page (known, unknown)
  const [appState, setAppState] = useState<AppState>("REDIRECT");
  // For opt-out of cookies
  const [optedOut, setOptedOut] = useState(false);
  // Governs render of Stripe checkout modal and parent container class conditional (e.g. removeScroll)
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  // Stores the current array of thumbnail images to show in popup modal in plan view
  const [currentThumbnailArray, setCurrentThumbnailArray] = useState<string[]>(
    []
  );
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    // Stores the plan_id for a plan that will be passed to Stripe
    planId: null,
    // Stores the returnValue enum that will be passed to Stripe which dictates which return URL Stripe uses post-purchase
    stripeReturnVal: null,
    // Stores "known" or "unknown" for a given plan for purchase to also dictate STripe's return URL
    planType: null,
  });

  const value = {
    plan,
    setPlan,
    showBadWordsAlert,
    setShowBadWordsAlert,
    showAPIErrorMessage,
    setShowAPIErrorMessage,
    planShareData,
    setPlanShareData,
    isShareModalOpen,
    setIsShareModalOpen,
    shouldRefreshPlans,
    setShouldRefreshPlans,
    isEditModalOpen,
    setIsEditModalOpen,
    isAdminEditModalOpen,
    setIsAdminEditModalOpen,
    revisedPlan,
    setRevisedPlan,
    isLoading,
    setIsLoading,
    appState,
    setAppState,
    optedOut,
    setOptedOut,
    showCheckoutModal,
    setShowCheckoutModal,
    currentThumbnailArray,
    setCurrentThumbnailArray,
    checkoutData,
    setCheckoutData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook for the auth context
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AuthProvider");
  }
  return context;
}
