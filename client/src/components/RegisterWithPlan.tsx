import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserInfo,
  PlanType,
  KnownDestinationDataTypes,
  UnknownDestinationDataTypes,
} from "../types/types";
import { useAuth } from "../contexts/AuthContext";
import CancelIcon from "@mui/icons-material/Cancel";
import { useAppContext } from "../contexts/AppContext";
import logo from "../assets/logos/planible_logo_dark_small.webp";

type RegisterWithPlanProps = {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  planType: PlanType;
  responseData: KnownDestinationDataTypes | UnknownDestinationDataTypes;
};

function RegisterWithPlan({
  setIsModalOpen,
  planType,
  responseData,
}: RegisterWithPlanProps) {
  // Will always show as a modal, whereas login will be a page accessed from hamburger menu
  const { userInfo, setUserInfo, setIsLoggedIn } = useAuth();
  const { setAppState } = useAppContext();

  const [registerError, setRegisterError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loginFailed, setLoginFailed] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showUserMessage, setShowUserMessage] = useState(false);
  const [userMessage, setUserMessage] = useState("");

  const navigate = useNavigate();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Submit button for account registration via Planible
  const submitRegister = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      userInfo.email === "" ||
      userInfo.firstName === "" ||
      userInfo.password === ""
    ) {
      setErrorMessage("Make sure you've added all fields");
      setRegisterError(true);
      return;
    }

    if (emailRegex.test(userInfo.email) === true) {
      registerUser();
    } else {
      setErrorMessage("Enter a valid email address");
      setRegisterError(true);
      return;
    }
    // ;
  };

  const submitLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    loginUser();
  };

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setUserInfo((prev) => ({
      ...prev,
      [name as keyof UserInfo]: value,
    }));
  };

  console.log(planType);

  const registerUser = async () => {
    try {
      const response = await fetch("/auth/register", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: userInfo.email,
          firstName: userInfo.firstName,
          password: userInfo.password,
        }),
      });

      const data = await response.json();

      console.log("Here is data:", data);

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      } else {
        setIsLoggedIn(true);
        setUserInfo(data);
        setAppState("LOADING");
        setIsModalOpen(false);

        // If the logged in / registered user has plans available OR is a first-time user with free plans, route accordingly:
        if (data.freePlansGenerated === 0 || data.plansRemainingCurrent > 0) {
          if (planType === "DESTINATION_UNKNOWN") {
            navigate("/your-destination-plan");
          } else if (planType === "DESTINATION_KNOWN") {
            navigate("/your-plan");
          }
        } else {
          // Case: logged in, return user with no free plans remaining AND no subscription in place / no remaining plans (used all of them)
          // User is required to purchase an individual or pack of plans to proceed to plan creation. So, load PurchasePlan:
          navigate("/pricing");
        }
      }
    } catch (error) {
      console.error("Error during registration:", error);
      setRegisterError(true);

      let errorMsg = "Something went wrong";
      if (error instanceof Error) {
        errorMsg = error.message;
      } else if (typeof error === "string") {
        errorMsg = error;
      }
      setErrorMessage(errorMsg);
      setTimeout(() => {
        setRegisterError(false);
        setErrorMessage("");
      }, 4000);
    }
  };

  async function loginUser() {
    try {
      const response = await fetch(
        "/auth/login", //path to login (see vite.config)
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: userInfo.email,
            password: userInfo.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setLoginFailed(true);
        setErrorMessage(data.error);
        setShowUserMessage(false);
        throw new Error("Login failed");
      } else {
        setIsLoggedIn(true);
        setUserInfo(data);
        setAppState("LOADING");

        setLoginFailed(false);
        setErrorMessage("");
        setIsModalOpen(false);

        console.log("Here is data within login handleClick: ", data);

        // If the logged in / registered user has plans available OR is a first-time user with free plans, route accordingly:
        if (data.freePlansGenerated === 0 || data.plansRemainingCurrent > 0) {
          if (planType === "DESTINATION_UNKNOWN") {
            navigate("/your-destination-plan");
          } else if (planType === "DESTINATION_KNOWN") {
            navigate("/your-plan");
          }
        } else {
          // Case: logged in, return user with no free plans remaining AND no subscription in place / no remaining plans (used all of them)
          // User is required to purchase an individual or pack of plans to proceed to plan creation. So, load PurchasePlan:
          navigate("/pricing");
        }
      }
    } catch (error) {
      console.error("Error during login", error);
      setLoginFailed(true);
      setErrorMessage("Login error");
      setShowUserMessage(false);
    }
  }

  const handleForgottenPassword = async (email: string) => {
    console.log("Starting forgot password for:", email); // Debug log

    try {
      console.log("aabout to make fetch request...");
      const response = await fetch("/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email,
          redirect: planType,
        }),
      });

      console.log("Response status:", response.status); // Debug log
      console.log("Response ok:", response.ok); // Debug log

      if (response.ok) {
        await storeResponseData();

        setLoginFailed(false);
        setShowUserMessage(true);
        setErrorMessage("");
        setUserMessage(
          "If that email exists, you'll receive an email link shortly."
        );
        console.log("Should have set showUserMessage to true"); // Debug log
      } else {
        console.log("Response not ok, status:", response.status);
        const errorData = await response.json();
        console.log("Error data:", errorData);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  // When a user has completed the survey and needs to reset their password, this will store their responses for loading once they login again
  const storeResponseData = async () => {
    try {
      const response = await fetch("/api/users/store-temp-response-data", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: userInfo.email,
          redirectParam: planType,
          responseData: responseData,
        }),
      });

      const data = await response.json();

      console.log("Here is storedResponseData: ", data);
      return data;
    } catch (error) {
      console.error("Error saving user's responses: ", error);
    }
  };

  return (
    <>
      <div className="registerModalOverlay">
        <div className="registerModalContentContainer">
          <p
            style={{
              position: "absolute",
              top: "5px",
              left: "7px",
              margin: "0",
              fill: "blue",
              cursor: "pointer",
              fontSize: "22px",
            }}
            onClick={() => setIsModalOpen(false)}
          >
            <CancelIcon sx={{ fill: "gray", fontSize: "19px" }} />
          </p>
          <img src={logo} alt="planible logo" style={{ width: "90px" }} />
          <div className="registerModalText">
            <h1
              style={{
                margin: "20px 0 5px 0",
                fontSize: "18px",
                fontWeight: "normal",
              }}
            >
              Almost there! Your custom travel plan is nearly ready.
            </h1>
            <div className="registerModalTextBox">
              {!showLogin ? (
                <p
                  style={{
                    margin: "10px 0",
                    fontSize: "16px",
                    fontWeight: "bold",
                  }}
                >
                  Sign in to get your free personalized travel plan, then
                  purchase credits to create more.
                </p>
              ) : (
                <p
                  style={{
                    margin: "10px 0",
                    fontSize: "16px",
                    fontWeight: "bold",
                  }}
                >
                  Sign in to get your free personalized travel plan, then
                  purchase credits to create more.
                </p>
              )}
            </div>
          </div>

          {/* Conditionally render register form as default. */}
          {/* If user clicks "already have an account," render login form instead */}
          {!showLogin && (
            <>
              <form
                action=""
                className="registerForm"
                onSubmit={submitRegister}
              >
                <label htmlFor="firstName">First name:</label>
                <input
                  className="loginInput"
                  type="text"
                  placeholder="Alice"
                  name="firstName"
                  value={userInfo.firstName}
                  onChange={setFormValues}
                />
                <label htmlFor="email">Email:</label>
                <input
                  className="loginInput"
                  type="text"
                  placeholder="name@example.com"
                  name="email"
                  value={userInfo.email}
                  onChange={setFormValues}
                />
                <label htmlFor="password">Password:</label>
                <input
                  className="loginInput"
                  type="password"
                  //   placeholder="example: Count Woofula"
                  name="password"
                  value={userInfo.password}
                  onChange={setFormValues}
                />

                <div className="registerButtonContainer">
                  <button className="registerModalButton">
                    See my travel plan
                  </button>
                </div>
              </form>
              <h4>
                Already have an account?{" "}
                <span
                  onClick={() => setShowLogin(true)}
                  style={{ cursor: "pointer", textDecoration: "underline" }}
                >
                  Sign in
                </span>
              </h4>
            </>
          )}
          {showLogin && (
            <>
              <form action="" className="registerForm" onSubmit={submitLogin}>
                <label htmlFor="email">Email:</label>
                <input
                  className="loginInput"
                  type="text"
                  placeholder="name@example.com"
                  name="email"
                  value={userInfo.email}
                  onChange={setFormValues}
                />
                <label htmlFor="password">Password:</label>
                <input
                  className="loginInput"
                  type="password"
                  //   placeholder="example: Count Woofula"
                  name="password"
                  value={userInfo.password}
                  onChange={setFormValues}
                />

                <div className="registerButtonContainer">
                  <button className="register">Sign in</button>
                </div>
              </form>
            </>
          )}
          {(registerError || loginFailed) && (
            <>
              <h3 style={{ margin: "2px", color: "red" }}>{errorMessage}</h3>
              <div className="loginForgotPassword">
                <h4>Password doesn't match. Want to reset?</h4>
                <button
                  type="button"
                  className="register"
                  style={{
                    margin: "10px 0 0 0",
                    color: "white",
                    fontSize: "14px",
                  }}
                  onClick={() => {
                    handleForgottenPassword(userInfo.email);
                  }}
                >
                  Email me reset link
                </button>
              </div>
            </>
          )}
          {showUserMessage && (
            <div className="loginForgotPassword">
              <h4>{userMessage}</h4>{" "}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default RegisterWithPlan;
