import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import { useState } from "react";

function Account() {
  const { userInfo, setUserInfo } = useAuth();

  const [userMessage, setUserMessage] = useState("");

  console.log(userInfo);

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
        updateFirstName();
      } else if (itemKey === "Email") {
        if (tempValue.includes("@") && tempValue.length > 0) {
          updateEmail();
        } else {
          setIsEditing(false);
          setUserMessage("Make sure you're using a valid email.");
          setTimeout(() => {
            setUserMessage("");
          }, 3000);
        }
      } else if (itemKey === "Password") {
        if (tempValue.length < 5) {
          setIsEditing(false);
          setUserMessage("Please make your password at least 5 characters");
          setTimeout(() => {
            setUserMessage("");
          }, 3000);
        } else {
          updatePassword();
        }
      }
    };

    const updateFirstName = async () => {
      try {
        const response = await fetch("/auth/account-update-first-name", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            first_name: tempValue,
            user_id: userInfo.id,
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

    const updateEmail = async () => {
      try {
        const response = await fetch("/auth/account-update-email", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            email: tempValue,
            user_id: userInfo.id,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setUserInfo((prevValue) => ({
            ...prevValue,
            email: tempValue,
          }));
          setIsEditing(false);
        }

        if (!response.ok) {
          setUserMessage(data.error);
          setTimeout(() => {
            setUserMessage("");
          }, 3000);
          setIsEditing(false);
        }
      } catch (error) {
        console.error(error);
      }
    };

    // TODO: UPDATE PASSWORD FUNCTION AND ROUTE
    const updatePassword = async () => {
      try {
        const response = await fetch("/auth/account-update-password", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            password: tempValue,
            user_id: userInfo.id,
          }),
        });

        const data = await response.json();
        console.log(data);

        if (response.ok) {
          setIsEditing(false);
          setUserMessage(data.message);
          setTimeout(() => {
            setUserMessage("");
          }, 3000);
        }

        if (!response.ok) {
          setUserMessage(data.error);
          setTimeout(() => {
            setUserMessage("");
          }, 3000);
          setIsEditing(false);
        }
      } catch (error) {
        console.error(error);
      }
    };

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
        {userMessage && <p>{userMessage}</p>}
      </div>
    </div>
  );
}

export default Account;
