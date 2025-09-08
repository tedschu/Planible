import Header from "../components/Header";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function ResetPassword() {
  const [pass, setPass] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [showUserMessage, setShowUserMessage] = useState(false);
  const [searchParams] = useSearchParams();
  const [userEmail, setUserEmail] = useState("");
  const [isValidToken, setIsValidToken] = useState(false);
  const [successfulReset, setSuccessfulReset] = useState(false);

  const searchParamToken = searchParams.get("token");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    resetPassword();
  };

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { value } = event.target;

    setPass(value);
  };

  useEffect(() => {
    if (searchParamToken) {
      checkResetToken();
    }
  }, [searchParamToken]);

  const checkResetToken = async () => {
    try {
      const response = await fetch(
        `/auth/check-reset-token/${searchParamToken}`,
        {
          method: "GET",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setShowUserMessage(true);
        setUserMessage(data.error);
        setIsValidToken(false);
      }

      if (response.ok) {
        setIsValidToken(true);
        setUserEmail(data.email);
        setShowUserMessage(false);
        setUserMessage("");
      }
    } catch (error) {
      console.error(error);
      setShowUserMessage(true);
      setUserMessage("Something went wrong. Try again.");
    }
  };

  // Resets the password
  const resetPassword = async () => {
    try {
      const response = await fetch("/auth/update-password", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          password: pass,
          token: searchParamToken,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setUserMessage(data.message);
        setShowUserMessage(true);
        setSuccessfulReset(true);
      }

      if (!response.ok) {
        setUserMessage("Something went wrong.");
        setShowUserMessage(true);
      }

      console.log(data);
    } catch (error) {
      console.error(error);
      setShowUserMessage(true);
      setUserMessage("Something went wrong. Try again.");
    }
  };

  // TODO / FUNCTION CALL: ON SUBMIT, POST TO UPDATE AUTH ROUTE FOR NEW PASSWORD, RETURN CONFIRMATION, DIRECT USER TO /LOGIN
  return (
    <>
      <div className="loginContainer">
        <div className="backgroundImage"></div>
        <Header variant="header-fixed" shade="light" />
        <div className="loginContentContainer">
          {isValidToken && !successfulReset && (
            <>
              <p style={{ textAlign: "center", margin: "0 0 10px 0" }}>
                Update your password{" "}
                {userEmail !== "" && <span>for {userEmail}</span>}
              </p>

              <form action="" className="loginForm" onSubmit={submit}>
                <input
                  className="loginInput"
                  type="password"
                  //   placeholder="example: Count Woofula"
                  name="password"
                  placeholder="Password"
                  value={pass}
                  onChange={setFormValues}
                />

                <div className="registerButtonContainer">
                  <button className="register">Reset password</button>
                </div>
              </form>
            </>
          )}
          {showUserMessage && (
            <div
              style={{
                color: "white",
                margin: "20px 0 0 0",
                textAlign: "center",
              }}
            >
              {userMessage}
            </div>
          )}
          {(!isValidToken || successfulReset) && (
            <Link to={"/login"} style={{ margin: "10px 0 0 0" }}>
              Login
            </Link>
          )}
        </div>
      </div>
    </>
  );
}

export default ResetPassword;
