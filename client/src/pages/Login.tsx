import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/Header";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";

function Login() {
  const { setUserInfo, setIsLoggedIn } = useAuth();
  const [loginFailed, setLoginFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showUserMessage, setShowUserMessage] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const { setCurrentStep, setKnownDestinationData, setUnknownDestinationData } =
    useQuestionsResponses();

  const navigate = useNavigate();
  const location = useLocation();

  // Submit button for account registration via Planible
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    loginUser();
  };

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setLoginForm((prev) => ({
      ...prev,
      [name as keyof typeof loginForm]: value,
    }));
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
            email: loginForm.email,
            password: loginForm.password,
          }),
        }
      );

      const data = await response.json();
      console.log("Here is data post login: ", data);

      if (!response.ok) {
        // throw new Error("Login failed");
        setErrorMessage(data.message);
        setLoginFailed(true);
        setTimeout(() => {
          setLoginFailed(false);
        }, 6000);
      } else {
        const redirectParam = await checkForTempResponseData(loginForm.email);
        console.log("This is redirectParam: ", redirectParam);

        setUserInfo(data);
        setIsLoggedIn(true);
        setLoginForm({ email: "", password: "" });
        setLoginFailed(false);

        // TODO: UPDATE LOGIC FOR POINTING NAVIGATE BASED ON EXISTINCE OR NOT OF DATA IN TEMP USER TABLE

        if (redirectParam === "DESTINATION_KNOWN") {
          navigate("/build-plan");
        } else if (redirectParam === "DESTINATION_UNKNOWN") {
          navigate("/find-destination");
        } else {
          const from = location.state?.from?.pathname || "/me"; // Default to /me
          navigate(from, { replace: true });
        }
      }
    } catch (error) {
      console.error("Error during login", error);
      setLoginFailed(true);
    }
  }

  const checkForTempResponseData = async (email: string) => {
    try {
      const response = await fetch(
        `/api/users/get-temp-response-data/${email}`,
        {
          method: "GET",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        // 404 is expected when there's no temp data - don't log it
        if (response.status !== 404) {
          console.error("Unexpected error checking temp data:", result.error);
        }
        return null;
      }

      if (response.ok && result.success) {
        // return redirectParam
        // update State
        setCurrentStep(5);

        if (result.data.redirectParam === "DESTINATION_KNOWN") {
          setKnownDestinationData(result.data.user_question_response_data);
        } else if (result.data.redirectParam === "DESTINATION_UNKNOWN") {
          setUnknownDestinationData(result.data.user_question_response_data);
        }

        return result.data.redirectParam;
      }
    } catch (error) {
      // console.error("Error retrieving response data", error);
      return null;
    }
  };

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
        }),
      });

      console.log("Response status:", response.status); // Debug log
      console.log("Response ok:", response.ok); // Debug log

      if (response.ok) {
        setLoginFailed(false);
        setShowUserMessage(true);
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

  return (
    <>
      <div className="loginContainer">
        {/* <div className="backgroundImage"></div> */}
        <Header variant="header-fixed" shade="light" />
        <div className="loginContentContainer">
          <form action="" className="loginForm" onSubmit={submit}>
            <h3 style={{ textAlign: "center", margin: "10px 0 15px 0" }}>
              Sign in to your Planible account
            </h3>
            <input
              className="loginInput"
              type="text"
              placeholder="Email"
              name="email"
              value={loginForm.email}
              onChange={setFormValues}
            />
            <input
              className="loginInput"
              type="password"
              //   placeholder="example: Count Woofula"
              name="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={setFormValues}
            />

            <div className="registerButtonContainer">
              <button className="register">Sign in</button>
            </div>
          </form>
          {loginFailed && errorMessage === "Password doesn't match" && (
            <>
              <div className="loginForgotPassword">
                <h4>Password doesn't match. Want to reset?</h4>
                <button
                  type="button"
                  className="register"
                  style={{ margin: "10px 0 0 0" }}
                  onClick={() => {
                    handleForgottenPassword(loginForm.email);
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

          <div className="loginRegisterContainer">
            <p>
              Don't have an account?{" "}
              <span
                style={{ cursor: "pointer", textDecoration: "underline" }}
                onClick={() => navigate("/register")}
              >
                Register here.
              </span>
            </p>
          </div>

          {loginFailed && errorMessage !== "Password doesn't match" && (
            <p
              style={{
                color: "var(--error)",
                fontWeight: "bold",
                margin: "15px 0 0 0",
              }}
            >
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default Login;
