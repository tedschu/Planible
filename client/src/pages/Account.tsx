import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";
import EditIcon from "@mui/icons-material/Edit";
import { useEffect, useState } from "react";
import DoneIcon from "@mui/icons-material/Done";
import CloseIcon from "@mui/icons-material/Close";
import DeleteAccountModal from "../components/DeleteAccountModal";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

type PurchaseData = {
  amount_paid: number;
  plans_purchased_in_order: number;
  created_at: string;
  discount_amount: number;
};

function Account() {
  const { userInfo, setUserInfo } = useAuth();
  const navigate = useNavigate();

  const [userMessage, setUserMessage] = useState("");
  const [userStats, setUserStats] = useState({
    joinedDate: "",
    numOfPlans: 0,
  });
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseData[]>([]);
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
    getPurchaseHistory();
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

  const getPurchaseHistory = async () => {
    try {
      const response = await fetch("/api/users/account-purchase-history", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        // console.log("This is data from purchaseHistory: ", data);

        setPurchaseHistory(data);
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

  const displayDate = new Date(
    userInfo.subscriptionExpiresAt ?? ""
  ).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const purchaseType = {
    PACK_10: "10 pack",
    PACK_20: "20 pack",
    PACK_3: "3 pack",
    PACK_5: "5 pack",
    PAY_PER_PLAN: "1 plan",
    none: "N/A",
  };

  // Main component to render the container
  return (
    <div className="accountContainer">
      <Header variant="header-fixed" shade="dark" />

      <div className="accountContentContainer">
        <h1 style={{ fontSize: "24px", marginBottom: "10px" }}>
          Welcome back, {userInfo.firstName}.{" "}
        </h1>
        <p style={{ color: "gray", margin: "0" }}>
          Joined Planible on {userStats.joinedDate}
        </p>
        <div className="accountUserStatsContainer">
          {userInfo.plansRemainingCurrent !== 0 ? (
            <>
              <div className="accountStatsBox statsBoxBlue">
                <p>Plans remaining</p>
                <h2>{userInfo.plansRemainingCurrent}</h2>
                <p>Use before {displayDate}</p>
              </div>
              <div className="accountStatsBox statsBoxWhite">
                <p>Total plans created</p>
                <h2>{userStats.numOfPlans}</h2>
                <p>All time</p>
              </div>
              <div className="accountStatsBox statsBoxWhite">
                <p>Current subscription</p>
                <h2 style={{ fontSize: "30px" }}>
                  {
                    purchaseType[
                      userInfo.purchaserType?.toUpperCase() as keyof typeof purchaseType
                    ]
                  }
                </h2>
                <p></p>
              </div>{" "}
            </>
          ) : (
            <div className="accountStatsBox statsBoxBlue">
              <p>
                Want to plan more trips? Get credits on our{" "}
                <Link to={"/pricing"}>pricing page</Link> to generate unlimited
                personalized vacation plans.
              </p>
            </div>
          )}
        </div>

        <div className="accountInfoContainer">
          <h2>Account information</h2>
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
        </div>

        <div className="accountInfoContainer">
          <h2>Purchase history</h2>

          {purchaseHistory &&
            purchaseHistory.map((purchase, index) => {
              const purchaseDate = new Date(
                purchase.created_at
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <div className="accountPurchaseBox" key={index}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <p
                      style={{
                        fontWeight: "bold",
                        margin: "5px 0",
                        fontSize: "16px",
                      }}
                    >
                      {purchase.plans_purchased_in_order}{" "}
                      {purchase.plans_purchased_in_order > 1 ? "plans" : "plan"}
                    </p>
                    <p style={{ margin: "0", color: "gray" }}>{purchaseDate}</p>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      textAlign: "right",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "16px",
                        margin: "5px 0",
                        fontWeight: "bold",
                      }}
                    >
                      ${purchase.amount_paid / 100}
                    </p>
                    {purchase.discount_amount > 0 && (
                      <p
                        style={{
                          margin: "0",
                          color: "green",
                        }}
                      >
                        ${purchase.discount_amount / 100} coupon applied
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

          <button
            className="accountBuyPlanButton"
            onClick={() => navigate("/pricing")}
          >
            Buy more plans
          </button>
        </div>

        <div className="accountInfoContainer">
          <h2>Settings</h2>

          <div className="accountPurchaseBox">
            <div>
              <p
                style={{
                  margin: "5px 0",
                  fontSize: "14px",
                }}
              >
                Analytics tracking:
              </p>
              <p style={{ color: "gray", margin: "0", fontSize: "12px" }}>
                Analytics help us improve Planible. Opting out disables tracking
                without affecting functionality.
              </p>
            </div>
            <p>
              {hasOptedOut ? (
                <span style={{ color: "red" }}>Disabled</span>
              ) : (
                <span style={{ color: "green" }}>Enabled</span>
              )}
              {!hasOptedOut && (
                <>
                  {" "}
                  - <a href="/opt-out">Opt out</a>
                </>
              )}
            </p>
          </div>

          <div className="accountDeleteContainer">
            <button
              type="button"
              className="deleteAccount"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              Delete account
            </button>
            {userMessage && <p>{userMessage}</p>}
          </div>
        </div>
      </div>
      {isDeleteModalOpen && (
        <DeleteAccountModal setIsDeleteModalOpen={setIsDeleteModalOpen} />
      )}
    </div>
  );
}

export default Account;
