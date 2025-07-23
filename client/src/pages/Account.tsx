import { input } from "motion/react-client";
import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import { useState } from "react";
import { Preview } from "@mui/icons-material";

function Account() {
  const { userInfo, setUserInfo, isLoggedIn, setIsLoggedIn } = useAuth();
  const user_id = Number(localStorage.getItem("userId"));
  const storedToken = localStorage.getItem("token");

  // Create a subcomponent for each row within this component with its own state value, isEditing
  // isEditing will control whether a text field or input is shown
  // e.g. each current accountItemBox will be a component
  // email, first name, password, delete account functionality

  interface AccountItemFieldProps {
    itemKey: string;
    itemValue: string;
    inputType: string;
  }

  // React subcomponent representing each account field (row): first name, email, password
  // Uses fragments to insert inside of accountContainer
  const AccountItemField = ({
    itemKey,
    itemValue,
    inputType,
  }: AccountItemFieldProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState("");

    const handleEditClick = () => {
      setIsEditing(true);
    };

    const handleCancelClick = () => {
      setIsEditing(false);
    };

    const handleSaveButton = () => {
      console.log("Into handleSaveButton, and here is itemkey:", itemKey);
      if (itemKey === "First Name") {
        console.log("Into update first name conditional...");
        updateFirstName();
      } else if (itemKey === "email") {
        updateEmail();
      } else if (itemKey === "password") {
        updatePassword();
      }
    };

    const updateFirstName = async () => {
      try {
        const response = await fetch("/auth/account-update-first-name", {
          method: "POST",
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${storedToken}`,
          },
          body: JSON.stringify({
            first_name: tempValue,
            user_id: user_id,
          }),
        });

        const data = await response.json();

        console.log(data);
        if (response.ok) {
          setUserInfo((prevValue) => ({
            ...prevValue,
            firstName: tempValue,
          }));
          setIsEditing(false);
        }
      } catch (error) {
        console.error(error);
      }
    };

    const updateEmail = async () => {};

    const updatePassword = async () => {};

    return (
      <>
        <div className="accountItemBox">
          <div className="accountItemBoxKey">{itemKey}</div>
          {isEditing ? (
            <input
              style={{
                border: "1px solid lightgray",
                borderRadius: "8px",
                padding: "0 5px",
              }}
              type={inputType}
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              autoFocus
            ></input>
          ) : (
            <div className="accountItemBoxValue">{itemValue}</div>
          )}
          {isEditing ? (
            <div className="accountItemBoxActionButtons">
              <button
                style={{
                  backgroundColor: "var(--success)",
                  color: "white",
                }}
                onClick={() => handleSaveButton()}
              >
                Save
              </button>
              <button
                style={{ backgroundColor: "var(--error)", color: "white" }}
                onClick={() => handleCancelClick()}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div
              className="accountItemBoxEditButton"
              onClick={() => handleEditClick()}
            >
              <EditIcon sx={{ fontSize: "medium", padding: "1px 0" }} />
            </div>
          )}
        </div>
      </>
    );
  };

  // Main component to render the container
  return (
    <div className="accountContainer">
      <Header variant="header-fixed" />
      <div className="backgroundImage"></div>

      <div className="accountContentContainer">
        <h2 style={{ fontSize: "18px" }}>Hey, {userInfo.firstName}. </h2>

        <div className="accountContentBox">
          {/* Add three accountItemBox components once it's built */}
          <AccountItemField
            itemKey="First Name"
            itemValue={userInfo.firstName}
            inputType="text"
          />
          <AccountItemField
            itemKey="Email"
            itemValue={userInfo.email}
            inputType="email"
          />
          <AccountItemField
            itemKey="Password"
            itemValue="not shown"
            inputType="password"
          />
        </div>
      </div>
    </div>
  );
}

export default Account;
