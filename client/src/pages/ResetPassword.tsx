import Header from "../components/Header";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

function ResetPassword() {
  const [pass, setPass] = useState("");
  const [searchParams] = useSearchParams();

  const searchParamToken = searchParams.get("token");

  console.log("Here's searchParams: ", searchParamToken);

  const submit = async () => {};

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setPass(value);
    console.log(pass);
  };

  // TODO / PAGE LOAD: GRAB TOKEN FROM PARAMS, CALL FUNCTION TO FIND TOKEN AND RETURN EMAIL, STORE / DISPLAY EMAIL
  // TODO / FUNCTION CALL: ON SUBMIT, POST TO UPDATE AUTH ROUTE FOR NEW PASSWORD, RETURN CONFIRMATION, DIRECT USER TO /LOGIN
  return (
    <>
      <div className="loginContainer">
        <div className="backgroundImage"></div>
        <Header variant="header-fixed" />
        <div className="loginContentContainer">
          <p>Update your password for [EMAIL]</p>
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
        </div>
      </div>
    </>
  );
}

export default ResetPassword;
