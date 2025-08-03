// import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import { useNavigate } from "react-router-dom";

type AdminUserInfoType = {
  email: string;
  password: string;
};

function AdminLogin() {
  const { isAdminLoggedIn, setIsAdminLoggedIn } = useAdminAuth();

  const [adminUserInfo, setAdminUserInfo] = useState<AdminUserInfoType>({
    email: "",
    password: "",
  });
  const [userMessage, setUserMessage] = useState("");
  const navigate = useNavigate();

  console.log(isAdminLoggedIn);
  // Submit button for account registration via Dandylion
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    loginAdminUser();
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

  async function loginAdminUser() {
    try {
      const response = await fetch("/admin/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: adminUserInfo.email,
          password: adminUserInfo.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setUserMessage(data.message);
        setTimeout(() => {
          setUserMessage("");
        }, 5000);
      }

      if (response.ok) {
        setIsAdminLoggedIn(true);
        navigate("/admin/plans");
      }
    } catch (error) {
      console.error("Error during login", error);
    }
  }

  return (
    <>
      <div className="genPageContainer">
        <div className="backgroundImage"></div>
        <div className="genContentContainer">
          <h1>Admin login</h1>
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
          {userMessage !== "" && userMessage}
        </div>
      </div>
    </>
  );
}

export default AdminLogin;
