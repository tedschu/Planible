import Header from "../components/Header";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

function ResetPassword() {
  const [pass, setPass] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [showUserMessage, setShowUserMessage] = useState(false);
  const [searchParams] = useSearchParams();
  const [userEmail, setUserEmail] = useState("");
  const [isValidToken, setIsValidToken] = useState(false);

  const searchParamToken = searchParams.get("token");

  console.log("Here's searchParams: ", searchParamToken);

  const submit = async (e) => {
    e.preventDefault();
  };

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setPass(value);
    console.log(pass);
  };

  useEffect(() => {
    if (searchParamToken) {
      checkResetToken();
    }
  }, [searchParamToken]);

  const checkResetToken = async () => {
    try {
      console.log("Inside checkResetToken...");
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

      console.log(data);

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

  // TODO / PAGE LOAD: GRAB TOKEN FROM PARAMS, CALL FUNCTION TO FIND TOKEN AND RETURN EMAIL, STORE / DISPLAY EMAIL
  // TODO / FUNCTION CALL: ON SUBMIT, POST TO UPDATE AUTH ROUTE FOR NEW PASSWORD, RETURN CONFIRMATION, DIRECT USER TO /LOGIN
  return (
    <>
      <div className="loginContainer">
        <div className="backgroundImage"></div>
        <Header variant="header-fixed" />
        <div className="loginContentContainer">
          {isValidToken && (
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
        </div>
      </div>
    </>
  );
}

export default ResetPassword;
