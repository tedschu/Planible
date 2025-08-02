// import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAdminAuth } from "../contexts/AdminAuthContext";

type AdminUserInfoType = {
  email: string;
  password: string;
};

function AdminLogin() {
  const { isAdminLoggedIn } = useAdminAuth();

  const [adminUserInfo, setAdminUserInfo] = useState<AdminUserInfoType>({
    email: "",
    password: "",
  });

  console.log(isAdminLoggedIn);
  // Submit button for account registration via Dandylion
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // loginAdminUser();
  };

  // Handles form values
  const setFormValues = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setAdminUserInfo((prev) => ({
      ...prev,
      [name as keyof AdminUserInfoType]: value,
    }));
  };

  // async function loginAdminUser() {
  //   try {
  //     const response = await fetch(
  //       "/auth/login", //path to login (see vite.config)
  //       {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           email: adminUserInfo.email,
  //           password: adminUserInfo.password,
  //         }),
  //       }
  //     );

  //     const data = await response.json();

  //     if (!response.ok) {
  //       // throw new Error("Login failed");
  //       setErrorMessage(data.message);
  //       setLoginFailed(true);
  //       setTimeout(() => {
  //         setLoginFailed(false);
  //       }, 6000);
  //     } else {
  //       // localStorage.setItem("token", data.token); // SETS TOKEN TO LOCALSTORAGE IN BROWSER
  //       // localStorage.setItem("userId", data.id); // SETS USER ID INTO LOCALSTORAGE TO HELP WITH RENDERING USER DATA ON GAME AND ACCOUNT PAGES
  //       setUserInfo((prev) => ({
  //         ...prev,
  //         firstName: data.firstName,
  //         id: data.id,
  //       }));
  //       setIsLoggedIn(true);
  //       setLoginFailed(false);
  //       const from = location.state?.from?.pathname || "/me"; // Default to /me
  //       navigate(from, { replace: true });
  //     }
  //   } catch (error) {
  //     console.error("Error during login", error);
  //     setLoginFailed(true);
  //   }
  // }

  return (
    <>
      <div className="genPageContainer">
        <div className="backgroundImage"></div>
        <div className="genContentContainer">
          <h2>Admin login</h2>
          <form action="" className="loginForm" onSubmit={submit}>
            <input
              className="loginInput"
              type="text"
              placeholder="Email"
              name="email"
              value={adminUserInfo.email}
              onChange={setFormValues}
            />
            <input
              className="loginInput"
              type="password"
              //   placeholder="example: Count Woofula"
              name="password"
              placeholder="Password"
              value={adminUserInfo.password}
              onChange={setFormValues}
            />

            <div className="registerButtonContainer">
              <button className="register">Sign in</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default AdminLogin;
