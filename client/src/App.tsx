import { useEffect, useState } from "react";
import "./index.css";
import DestinationUnknown from "./pages/DestinationUnknown";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Me from "./pages/Me";
import ResultsDestinationKnown from "./pages/ResultsDestinationKnown";
import ResultsDestinationUnknown from "./pages/ResultsDestinationUnknown";
import PlanDetail from "./pages/PlanDetail";
import Path from "./pages/Path";
import DestinationKnown from "./pages/DestinationKnown";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { QuestionsResponsesProvider } from "./contexts/QuestionsResponsesContext";
import { AppProvider } from "./contexts/AppContext";
import Register from "./pages/Register";
import ProtectedRoutes from "./components/ProtectedRoutes";
import ResetPassword from "./pages/ResetPassword";
import Account from "./pages/Account";
import Feedback from "./pages/Feedback";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import AdminLogin from "./admin/AdminLogin";
import AdminPlans from "./admin/AdminPlans";
import AdminProtectedRoutes from "./components/AdminProtectedRoutes";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import OptOut from "./pages/Opt-out";
import About from "./pages/About";
import PlanDetailExample1 from "./pages/homeExamplePlans/PlanDetailExample1";
import PlanDetailExample2 from "./pages/homeExamplePlans/PlanDetailExample2";
import NotFound from "./pages/NotFound";
import { useAppContext } from "./contexts/AppContext";
import Checkout from "./pages/Checkout";
import Pricing from "./pages/Pricing";
import Thanks from "./pages/Thanks";

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

// Component that handles user data fetching
function AppContent() {
  const { setUserInfo, setIsLoggedIn } = useAuth();
  const { plan } = useAppContext();
  // const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  // Extracts info about the route (ex. / or /login)
  const location = useLocation();

  const getUserData = async () => {
    try {
      const response = await fetch("/api/users/me", {
        credentials: "include",
        headers: {
          // Authorization: `Bearer ${storedToken}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUserInfo(userData);
        setIsLoggedIn(true);
      } else {
        // Token is invalid or expired
        // localStorage.removeItem("token");
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      // localStorage.removeItem("token");
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Get user data on component mount
  useEffect(() => {
    getUserData();
  }, []);

  // Sets page title / description for 'path' and 'about' pages for SEO
  // Also sets path (e.g. URL) for GA measurement
  useEffect(() => {
    // For every change in location.pathname (new page/component), scroll to top
    window.scrollTo(0, 0);

    const routeMetaTags: Record<
      string,
      { title: string; description: string }
    > = {
      "/about": {
        title: "About Planible - Smart Travel Planning",
        description:
          "Learn how Planible builds travel plans and itineraries customized to your interests and preferences.",
      },
      "/path": {
        title: "Choose Your Plan Type - Planible",
        description:
          "Whether you need help finding where to go, or just need a plan for what to do while you're on vacation, Planbile can help.",
      },
      "/me": {
        title: "My Plans | Planible",
        description:
          "View and manage your personalized travel plans and itineraries.",
      },
    };

    // **** Logic for setting title / description tags
    // First, if it's a plan page (/plans/), then set custom title/desc to destination name
    if (
      location.pathname.startsWith("/plans/") &&
      plan?.plan_data?.destination?.location
    ) {
      document.title = `${plan?.plan_data?.destination?.location} Travel Plan | Planible`;
      const description = document.querySelector('meta[name="description"]');
      if (description) {
        description.setAttribute(
          "content",
          `Discover a custom travel plan for ${plan?.plan_data?.destination?.location}. Planible builds personalized itinerary based on your preferences and interests.`
        );
      }
      // ...otherwise, use the title/desc for the paths in routeMetaTags.
      // If there are none (e.g. for any other page), default to standard title/desc
    } else {
      // Stores metadata for any of the specified paths in routeMetaTags
      const routeMetaData = routeMetaTags[location.pathname];
      const defaultMetaData = {
        title: "Planible | AI-Powered Travel Planner & Destination Finder",
        description:
          "Find your perfect vacation destination and plan what to do there with Planible's AI quiz. Answer 5 questions to get personalized location and activity recommendations.",
      };

      const finalMetaData = routeMetaData ? routeMetaData : defaultMetaData;

      document.title = finalMetaData.title;
      const description = document.querySelector('meta[name="description"]');
      if (description) {
        description.setAttribute("content", finalMetaData.description);
      }
    }

    // Updates GA tag with pathname (URL directory)
    if (window.gtag) {
      window.gtag("config", "GA_TRACKING_ID", {
        page_path: location.pathname + location.search,
      });
    }
  }, [location.pathname, plan]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/path" element={<Path />} />
      <Route path="/build-plan" element={<DestinationKnown />} />
      <Route path="/find-destination" element={<DestinationUnknown />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/opt-out" element={<OptOut />} />
      <Route path="/about" element={<About />} />
      <Route path="/example-plan-1" element={<PlanDetailExample1 />} />
      <Route path="/example-plan-2" element={<PlanDetailExample2 />} />
      <Route path="/plans/:plan_id" element={<PlanDetail />} />
      <Route path="/pricing" element={<Pricing />} />

      {/* Protected routes, e.g. must be logged in */}
      <Route
        path="/me"
        element={
          <ProtectedRoutes>
            <Me />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/your-destination-plan"
        element={
          <ProtectedRoutes>
            <ResultsDestinationUnknown />
          </ProtectedRoutes>
        }
      />
      <Route
        path="/your-plan"
        element={
          <ProtectedRoutes>
            <ResultsDestinationKnown />
          </ProtectedRoutes>
        }
      />
      {/* <Route
        path="/plans/:plan_id"
        element={
          <ProtectedRoutes>
            <PlanDetail />
          </ProtectedRoutes>
        }
      /> */}
      <Route
        path="/account"
        element={
          <ProtectedRoutes>
            <Account></Account>
          </ProtectedRoutes>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoutes>
            <Checkout></Checkout>
          </ProtectedRoutes>
        }
      />
      <Route
        path="/thanks"
        element={
          <ProtectedRoutes>
            <Thanks></Thanks>
          </ProtectedRoutes>
        }
      />

      {/* Admin route */}
      <Route path="/admin" element={<AdminLogin />} />

      {/* Admin protected routes */}
      <Route
        path="/admin/plans"
        element={
          <AdminProtectedRoutes>
            <AdminPlans />
          </AdminProtectedRoutes>
        }
      />

      {/* TODO: CREATE A 'NOT FOUND' PATH */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <>
      <AuthProvider>
        <AdminAuthProvider>
          <QuestionsResponsesProvider>
            <AppProvider>
              <AppContent />
            </AppProvider>
          </QuestionsResponsesProvider>
        </AdminAuthProvider>
      </AuthProvider>
    </>
  );
}

export default App;
