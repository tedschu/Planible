// import { useAuth } from "../contexts/AuthContext";
import { useState } from "react";
import { useAppContext } from "../contexts/AppContext";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { Destination } from "../types/types";
import { containsBadWords } from "../utils/containsBadWords";
import BadWordsAlert from "./BadWordsAlert";

function EditPlan() {
  // const { userInfo, setUserInfo, isLoggedIn, setIsLoggedIn, token, setToken } =
  //   useAuth();
  const {
    setPlan,
    setIsEditModalOpen,
    revisedPlan,
    setRevisedPlan,
    showBadWordsAlert,
    setShowBadWordsAlert,
  } = useAppContext();

  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [userAlert, setUserAlert] = useState("");
  let editsRemaining = 2 - Number(revisedPlan?.modified_count);
  console.log(editsRemaining);

  const navigate = useNavigate();

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;

    setRevisedPlan((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleClick = () => {
    // Checks for bad / inappropriate language in the user response
    if (containsBadWords(revisedPlan?.user_feedback ?? "")) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
      return;
    }

    // Ensures there is a value for user_feedback
    if (revisedPlan?.user_feedback.trim()) {
      setIsGeminiLoading(true);

      getRevisedPlanData();
    }
  };

  const getRevisedPlanData = async () => {
    try {
      const response = await fetch(
        // "/api/anthropicAPI/user-revised-recommendation",
        "/api/geminiAPI/user-revised-recommendation-gemini",

        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            plan_data: revisedPlan?.plan_data,
            user_feedback: revisedPlan?.user_feedback,
          }),
        }
      );

      if (!response.ok) {
        setUserAlert("There was an issue. Please try again.");
        setIsGeminiLoading(false);
        return;
      }

      const textData = await response.json();

      if (!textData) {
        throw new Error("Invalid response from API");
      }

      console.log("Here is text response from Gemini: ", textData);

      // ****  todo: update the below conditional - taken from resultsdestination component
      // When data comes back from Gemini: update DB, update Plan state, set isGeminiLoading to false, set isEditModalOpen to false (close modal)

      let updatedResult;

      if (textData) {
        // Pass plan_data and plan_id to functions, which call routes, returning the updated plan data to store in Plan state

        if (revisedPlan?.plan_key === "second_destination") {
          if (revisedPlan?.plan_id == null) {
            throw new Error("plan_id is missing or invalid");
          }
          updatedResult = await updateSecondDestination(
            textData,
            revisedPlan.plan_id
          );
        } else {
          console.log(
            "hitting updateDestination with:",
            textData,
            revisedPlan?.plan_id
          );
          if (revisedPlan?.plan_id == null) {
            throw new Error("plan_id is missing or invalid");
          }
          updatedResult = await updateDestination(
            textData,
            revisedPlan.plan_id
          );
        }
      } else {
        setIsGeminiLoading(false);
        throw new Error("Error generating revised plan_data from Gemini");
      }

      if (updatedResult) {
        // Update state values
        setPlan(updatedResult);
        setIsGeminiLoading(false);
        setIsEditModalOpen(false);
      }
    } catch (error) {
      console.error("error processing API response:", error);
      setUserAlert("There was an issue. Please try again.");
      setIsGeminiLoading(false);
    }
  };

  // ALSO ADD IN FUNCTION TO CALL ANTHROPIC MULTIPLE TIMES IF SYSTEM IS OVERLOADED

  const updateDestination = async (plan_data: Destination, plan_id: number) => {
    console.log("updateDestination called with:", { plan_data, plan_id });
    console.log("plan_id typeof: ", typeof plan_data);

    try {
      const response = await fetch("/api/users/plan-update-destination", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          destination: plan_data,
          plan_id: Number(plan_id),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      console.log("Here is the response from updateDestination: ", data);

      return data;
    } catch (error) {
      console.error("Error updating database for destination: ", error);
    }
  };

  const updateSecondDestination = async (
    plan_data: Destination,
    plan_id: number
  ) => {
    try {
      const response = await fetch(
        "/api/users/plan-update-second-destination",
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            second_destination: plan_data,
            plan_id: Number(plan_id),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      console.log("Here is the response from updateDestination: ", data);

      return data;
    } catch (error) {
      console.error("Error updating database for destination: ", error);
    }
  };

  console.log("Here is revisedPlan: ", revisedPlan);

  return (
    <>
      <div className="editModalOverlay">
        <div className="editModalContentContainer">
          <div
            className="close"
            onClick={() => setIsEditModalOpen(false)}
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
          <div className="editModalText">
            <h2>Revise your plan for {revisedPlan?.plan_data.location}</h2>
            <p>
              Describe what else you'd like to see in your travel plan in a
              sentence or two.
            </p>

            {editsRemaining === 2 ? (
              <p style={{ fontWeight: "bold" }}>
                You currently have {editsRemaining} edits remaining.
              </p>
            ) : (
              <p style={{ fontWeight: "bold" }}>
                You currently have {editsRemaining} edit remaining.
              </p>
            )}
            <div className="editModalTextDetails">
              <p style={{ fontWeight: "bold" }}>
                A few things to keep in mind:
              </p>
              <li>
                You can edit your plan up to two times. If you'd like additional
                edits, please create a new plan.{" "}
              </li>
              <li>
                This isn't intended to change your destination (ex. "I don't
                want to go to New Orleans anymore"). To do that,{" "}
                <span
                  style={{ textDecoration: "underline" }}
                  onClick={() => navigate("/path")}
                >
                  create a new plan
                </span>
                .
              </li>
              <li>
                Planible (at this time) does not plan for specific events (ex.
                "Find me the concert at the Auditorium on June 13th."). If this
                is a feature you'd like to see, let us know:
                feedback@planible.co.
              </li>
            </div>
          </div>
          <form className="editPlanForm" action="">
            <textarea
              autoFocus
              placeholder="For example: 'add a few more Italian restaurants to the trip' or 'give me different hotel options'..."
              rows={4}
              value={revisedPlan?.user_feedback}
              name="user_feedback"
              onChange={setFormValues}
              style={{
                width: "100%",
                borderRadius: "6px",
                padding: "5px",
                border: "1px solid var(--action-coral)",
                fontSize: "18px",
              }}
            />
            {!isGeminiLoading && (
              <div className="buttonContainer">
                <button
                  type="button"
                  className="next"
                  onClick={() => handleClick()}
                >
                  Revise plan
                </button>
              </div>
            )}
          </form>
          {showBadWordsAlert && <BadWordsAlert />}
          {userAlert !== "" && <div className="editPlanAlert">{userAlert}</div>}
          {isGeminiLoading && (
            <div style={{ margin: "15px 0" }}>
              <CircularProgress />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default EditPlan;
