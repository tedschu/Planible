import { useAuth } from "../contexts/AuthContext";
import { useAppContext } from "../contexts/AppContext";
import { useEffect, useState } from "react";
import LinkIcon from "@mui/icons-material/Link";
import Switch from "@mui/material/Switch";

function SharePlan() {
  const [sharedEmails, setSharedEmails] = useState<string[]>([]);
  const [previouslySharedEmails, setPreviouslySharedEmails] = useState<
    string[]
  >([]);

  // For share publicly switch
  const [checked, setChecked] = useState(false);
  const { userInfo } = useAuth();
  const { planShareData, setIsShareModalOpen, setShouldRefreshPlans } =
    useAppContext();
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    getPreviouslySharedEmails();
    getPublicShareStatus();
  }, [planShareData]);

  const getPreviouslySharedEmails = async () => {
    try {
      const response = await fetch(
        `/api/users/plan-shared-users/${planShareData.planID}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (data) {
        setPreviouslySharedEmails(data);
      }
    } catch (error) {}
  };

  const getPublicShareStatus = async () => {
    try {
      const response = await fetch(
        `/api/plans/get-public-share-status/${planShareData.planID}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (data.shared_publicly) {
        setChecked(data.shared_publicly);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email") as string;

    // Ensures that the user isn't adding themselves
    if (email === userInfo.email) {
      setShowAlert(true);
      event.currentTarget.reset();
      setTimeout(() => {
        setShowAlert(false);
      }, 2000);
      return;
    }

    if (email === "") return;

    setSharedEmails((prevState) => [...prevState, email]);

    event.currentTarget.reset();
  };

  //   Removes email chip
  const removeEmail = (emailToRemove: string) => {
    setSharedEmails((prevState) =>
      prevState.filter((email) => email !== emailToRemove)
    );
  };

  const shareEmails = async () => {
    try {
      const response = await fetch("/api/users/share-plan-users", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planShareData.planID,
          emails: sharedEmails,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Only send emails if the first request succeeded
        const emailResponse = await fetch(
          "/api/emails/send-plan-invites-resend",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-type": "application/json",
            },
            body: JSON.stringify({
              emails: sharedEmails,
              planData: {
                planID: planShareData.planID,
                destination: planShareData.destination,
              },
              senderName: userInfo.firstName,
              senderEmail: userInfo.email,
              imageUrl: planShareData.imageUrl,
            }),
          }
        );

        const emailData = await emailResponse.json();

        if (emailData.success) {
          console.log("Invites sent successfully!", emailData.message);
          setShouldRefreshPlans(true);
          setIsShareModalOpen(false);
        } else {
          console.error("Failed to send invites:", emailData.message);
        }
      } else {
        console.error("Failed to share plan with users:", data.message);
        // Handle the error appropriately - maybe show an error message to user
      }
    } catch (error) {
      console.error("Error sharing emails", error);
    }
  };

  const deleteEmailFromPlan = async (email: string, plan_id: number) => {
    try {
      const response = await fetch("/api/users/remove-shared-user", {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          plan_id: plan_id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await getPreviouslySharedEmails();
      }

      console.log(data);
    } catch (error) {}
  };

  const handleSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked(event.target.checked);
    updatePublicShareStatus(event.target.checked);
  };

  const updatePublicShareStatus = async (status: boolean) => {
    try {
      const response = await fetch(`/api/plans/update-public-share-status`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planShareData.planID,
          status: status,
        }),
      });

      const data = await response.json();

      console.log(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  console.log(checked);

  return (
    <>
      <div className="shareModalOverlay">
        <div className="shareContentContainer">
          <div
            className="close"
            onClick={() => setIsShareModalOpen(false)}
            style={{
              position: "absolute",
              top: "6px",
              left: "10px",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            x
          </div>
          <h3
            style={{
              fontSize: "16px",
              textAlign: "center",
              margin: "5px",
              fontWeight: "normal",
            }}
          >
            Invite others to see your plan:
          </h3>

          <h2 style={{ margin: "0 0 15px 0", fontSize: "24px" }}>
            {planShareData.destination}{" "}
            {planShareData.second_destination !== "" &&
              "and " + planShareData.second_destination}
          </h2>

          <div className="sharePublicContainer">
            <LinkIcon />
            <div className="sharePublicText">
              <h3>Share with anyone who has the link</h3>
              <p>Anyone with the link can view this plan</p>
            </div>
            <div className="sharePublicCheckbox">
              <Switch
                checked={checked}
                onChange={handleSwitchChange}
                slotProps={{ input: { "aria-label": "controlled switch" } }}
              />
            </div>
          </div>

          <form className="shareFormContainer" action="" onSubmit={submit}>
            <h3>Or invite specific people:</h3>
            <div className="shareFormInputContainer">
              <input
                type="text"
                placeholder="name@example.com"
                name="email"
                style={{
                  border: "none",
                  width: "200px",
                  borderRadius: "5px",
                  padding: "3px",
                  fontSize: "16px",
                }}
              />
              <button
                style={{
                  backgroundColor: "green",
                  color: "white",
                  padding: "3px 8px",
                  fontSize: "16px",
                }}
              >
                +
              </button>
            </div>
            {showAlert && (
              <h2 style={{ color: "red" }}>
                You can't share this plan with your email
              </h2>
            )}
            <div className="shareFormEmailList">
              {sharedEmails.map((email, index) => (
                <div className="emailPill" key={index}>
                  {email}
                  <div
                    onClick={() => removeEmail(email)}
                    style={{
                      backgroundColor: "var(--forest-green)",
                      marginLeft: "7px",
                      borderRadius: "50%",
                      width: "20px",
                      height: "20px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontSize: "13px",
                      color: "white",
                      cursor: "pointer",
                    }}
                  >
                    x
                  </div>
                </div>
              ))}
            </div>
          </form>

          {/* ADD CONDITIONAL THAT ARRAY > 0 */}
          {sharedEmails.length > 0 && (
            <button
              className="register"
              type="button"
              onClick={() => shareEmails()}
            >
              Send invites
            </button>
          )}

          {previouslySharedEmails.length > 0 && (
            <div className="shareExistingContainer">
              <p style={{ margin: "10px 0" }}>
                You've already shared this plan with:{" "}
              </p>
              <div className="shareExistingPillContainer">
                {previouslySharedEmails.map((email, index) => {
                  return (
                    <div className="emailPillExisting" key={index}>
                      {email}{" "}
                      <div
                        onClick={() => {
                          if (planShareData.planID !== null) {
                            deleteEmailFromPlan(email, planShareData.planID);
                          }
                        }}
                        style={{
                          backgroundColor: "var(--brand-slate-light)",
                          marginLeft: "7px",
                          borderRadius: "50%",
                          width: "20px",
                          height: "20px",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          fontSize: "13px",
                          color: "white",
                          cursor: "pointer",
                        }}
                      >
                        x
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default SharePlan;
