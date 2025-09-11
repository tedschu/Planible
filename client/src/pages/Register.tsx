import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserInfo } from "../types/types";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/Header";

function Register() {
  // Will always show as a modal, whereas login will be a page accessed from hamburger menu
  const { userInfo, setUserInfo, setIsLoggedIn } = useAuth();

  const [registerError, setRegisterError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // const [showUserMessage, setShowUserMessage] = useState(false);
  // const [userMessage, setUserMessage] = useState("");

  const navigate = useNavigate();

  // Submit button for account registration via Planible
  const submitRegister = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      userInfo.email === "" ||
      userInfo.firstName === "" ||
      userInfo.password === ""
    ) {
      setRegisterError(true);
      setErrorMessage("Make sure you've filled out all the fields.");
      setTimeout(() => {
        setRegisterError(false);
      }, 3000);
      return;
    }

    registerUser();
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

      console.log(data);

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      } else {
        // localStorage.setItem("token", data.token);
        // localStorage.setItem("userId", data.user.id);
        setUserInfo((prev) => ({
          ...prev,
          firstName: data.firstName,
          id: data.id,
        })); // And this
        setIsLoggedIn(true);
        navigate("/me");
      }
    } catch (error) {
      console.error("Error during registration:", error);
      setRegisterError(true);
      setErrorMessage(
        error instanceof Error ? error.message : "An unknown error occurred."
      );
      setTimeout(() => {
        setRegisterError(false);
      }, 3000);
    }
  };

  return (
    <>
      <div className="registerPageContainer">
        <Header variant="header-fixed" shade="light" />
        {/* <div className="backgroundImage"></div> */}
        <div className="registerContentContainer">
          <h1 style={{ fontSize: "19px" }}>
            Create a Planible account to view and create plans!
          </h1>

          {/* Conditionally render register form as default. */}
          {/* If user clicks "already have an account," render login form instead */}

          <form action="" className="registerForm" onSubmit={submitRegister}>
            <label htmlFor="firstName">First name:</label>
            <input
              id="firstName"
              type="text"
              placeholder="Alice"
              name="firstName"
              value={userInfo.firstName}
              onChange={setFormValues}
              className="loginInput"
            />
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              name="email"
              value={userInfo.email}
              onChange={setFormValues}
              className="loginInput"
            />
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              type="password"
              //   placeholder="example: Count Woofula"
              name="password"
              value={userInfo.password}
              onChange={setFormValues}
              className="loginInput"
            />

            <div className="registerButtonContainer">
              <button className="register" style={{ color: "white" }}>
                Create account
              </button>
            </div>
          </form>
          <h4 style={{ fontSize: "14px", fontWeight: "normal" }}>
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              style={{ cursor: "pointer", textDecoration: "underline" }}
            >
              Sign in
            </span>
          </h4>

          {registerError && (
            <p style={{ color: "red", fontWeight: "bold" }}>{errorMessage}</p>
          )}
        </div>
      </div>
    </>
  );
}

export default Register;
