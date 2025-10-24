import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import { useEffect, useState } from "react";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import DeleteAccountModal from "../components/DeleteAccountModal";
import { Link } from "react-router-dom";

function Account() {
  const { userInfo, setUserInfo } = useAuth();

  const [userMessage, setUserMessage] = useState("");
  const [userStats, setUserStats] = useState({
    joinedDate: "",
    numOfPlans: 0,
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [hasOptedOut, setHasOptedOut] = useState(false);

  // TODO: CREATE POP-UP FOR DELETE ACCOUNT / "ARE YOU SURE?"

  interface AccountItemFieldProps {
    itemKey: string;
    itemValue: string;
    inputType: string;
  }

  useEffect(() => {
    getUserStats();
    setHasOptedOut(document.cookie.includes("analytics_consent=false"));
  }, []);

  const getUserStats = async () => {
    try {
      const response = await fetch("/api/users/my-user-stats", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUserStats({
          joinedDate: data.formattedDate,
          numOfPlans: data.numberOfPlans,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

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
                padding: "0 10px",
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
                }}
                onClick={() => handleSaveButton()}
              >
                <DoneIcon sx={{ fontSize: "medium", fill: "white" }} />
              </button>
              <button
                style={{ backgroundColor: "var(--error)" }}
                onClick={() => handleCancelClick()}
              >
                <CloseIcon sx={{ fontSize: "medium", fill: "white" }} />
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

  console.log(userInfo);
  // Main component to render the container
  return (
    <div className="accountContainer">
      <Header variant="header-fixed" shade="dark" />
      <div className="backgroundImageDay"></div>

      <div className="accountContentContainer">
        <div className="accountUserStatsBox">
          <h2 style={{ fontSize: "20px", marginBottom: "10px" }}>
            Welcome back, {userInfo.firstName}.{" "}
          </h2>
          <p>Joined Planible on {userStats.joinedDate}</p>
          <p>You have {userStats.numOfPlans} plans created in total.</p>
          {userInfo.plansRemainingCurrent !== 0 ? (
            <p>
              You're a subscriber, with{" "}
              <span style={{ color: "white", fontWeight: "bold" }}>
                {" "}
                {userInfo.plansRemainingCurrent} plans remaining{" "}
              </span>
              . Please use these before {userInfo.subscriptionExpiresAt}.
            </p>
          ) : (
            <p>
              You're not currently a subscriber with purchased plans available.
              Check out our <Link to={"/pricing"}>pricing page</Link> to learn
              more.
            </p>
          )}
        </div>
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
            itemValue="(not shown)"
            inputType="password"
          />
        </div>
        <button
          type="button"
          className="deleteAccount"
          onClick={() => setIsDeleteModalOpen(true)}
        >
          Delete account
        </button>
        {userMessage && <p>{userMessage}</p>}
        <p>
          Analytics tracking:{" "}
          {hasOptedOut ? (
            <span style={{ color: "red" }}>Disabled</span>
          ) : (
            <span style={{ color: "lightgreen" }}>Enabled</span>
          )}
          {!hasOptedOut && (
            <>
              {" "}
              - <a href="/opt-out">Opt out</a>
            </>
          )}
        </p>
      </div>
      {isDeleteModalOpen && (
        <DeleteAccountModal setIsDeleteModalOpen={setIsDeleteModalOpen} />
      )}
    </div>
  );
}

export default Account;
