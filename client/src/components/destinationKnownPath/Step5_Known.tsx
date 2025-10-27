import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../progress/QuestionProgressBar";
import { useAuth } from "../../contexts/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormAlert from "../FormAlert";
import RegisterWithPlan from "../RegisterWithPlan";
import PurchasePlan from "../PurchasePlan";

function Step5() {
  const { isLoggedIn, userInfo } = useAuth();

  const {
    currentStep,
    setCurrentStep,
    knownDestinationData,
    setKnownDestinationData,
    knownDestinationDynamicQuestions,
  } = useQuestionsResponses();
  const {
    showBadWordsAlert,
    setShowBadWordsAlert,
    setAppState,
    setCheckoutData,
    checkoutData,
  } = useAppContext();
  // @ts-ignore
  const [showFormAlert, setShowFormAlert] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const navigate = useNavigate();

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const key = name as keyof typeof knownDestinationData;
    const tempObj = { ...knownDestinationData, [key]: value };
    setKnownDestinationData(tempObj);
  };

  function handleClick() {
    if (knownDestinationData.placesToAvoid) {
      if (containsBadWords(knownDestinationData.placesToAvoid)) {
        setShowBadWordsAlert(true);
        setTimeout(() => {
          setShowBadWordsAlert(false);
        }, 3000);
        return;
      }
    }

    // Set user's responses (knownDestinationData) to localStorage so they persist if the user has to check out (page refresh wipes out state / context)
    localStorage.setItem(
      "pendingPlanData",
      JSON.stringify({
        knownDestinationData: knownDestinationData,
        planType: "KNOWN",
      })
    );

    // For first time user, always send to plan creation (post login / register)
    // For !first time user, if NOT a subscriber with remaining plans, show popup to subscribe or purchase the plan BEFORE creation
    // For !first time user, if a subscriber with remaining plans, take to normal flow

    if (!isLoggedIn) {
      // Modal will handle the routing logic (paid or free / new user)
      openModal();
    } else if (isLoggedIn) {
      // Case: logged in, creating a free plan (first time user) OR a subscriber with remaining plans
      // Results components will handle routing logic from there (e.g. to preview OR full plan / PlanDetail)
      if (
        userInfo.freePlansGenerated === 0 ||
        userInfo.plansRemainingCurrent > 0
      ) {
        setAppState("LOADING");
        navigate("/your-plan");
      } else {
        // Case: logged in, return user with no free plans remaining AND no subscription in place / no remaining plans (used all of them)
        // User is required to purchase an individual or pack of plans to proceed to plan creation. So, load PurchasePlan:
        setCheckoutData({
          planId: null,
          stripeReturnVal: "to_results_loading",
          planType: "DESTINATION_KNOWN",
        });
        navigate("/pricing");
      }
    }
  }

  // // Handle Enter key to trigger Next step
  // const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
  //   if (event.key === "Enter" && !event.shiftKey) {
  //     event.preventDefault(); // Prevents new line
  //     handleClick(); // Calls the same function as the Next step button
  //   }
  // };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;

    setKnownDestinationData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleChipClickAccommodation = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setKnownDestinationData((prev) => {
      const currentSelections = prev.accommodationPreferences ?? [];

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          accommodationPreferences: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          accommodationPreferences: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelectedAccommodation = (chip: string) => {
    // return true or false
    if ((knownDestinationData.accommodationPreferences ?? []).includes(chip)) {
      return true;
    } else return false;
  };

  const handleChipClickTransport = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setKnownDestinationData((prev) => {
      const currentSelections = prev.transportationPreferences ?? [];

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          transportationPreferences: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          transportationPreferences: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelectedTransport = (chip: string) => {
    // return true or false

    if ((knownDestinationData.transportationPreferences ?? []).includes(chip)) {
      return true;
    } else return false;
  };

  return (
    <div className="stepContainer" style={{ margin: "70px 0 25px 0" }}>
      <div
        className="multiFormContainer"
        // onKeyDown={handleKeyDown}
        tabIndex={0}
        style={{ margin: "30px 0" }}
      >
        <h3 style={{ margin: "5px 0", color: "var(--ocean-blue)" }}>
          [optional] Add special requirements & preferences
        </h3>

        <QuestionProgressBar currentStep={currentStep} totalSteps={5} />

        <div
          className="advancedSelectionCategoryContainer"
          style={{ marginTop: "40px" }}
        >
          <h3
            style={{
              position: "absolute",
              top: "-8px",
              left: "8px",
              margin: "0",
              fontSize: "13px",
              fontWeight: "bold",
              color: "var(--brand-gold)",
            }}
          >
            REQUIREMENTS
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent even">
              <h3>Dietary restrictions:</h3>
              <textarea
                name="dietaryRestrictions"
                value={knownDestinationData.dietaryRestrictions}
                className="textAreaSmall"
                placeholder="My daughter is vegetarian."
                onChange={setFormValues}
                autoFocus
              ></textarea>
            </div>
            <div className="multiFormInputContent even">
              <h3>Accessibility:</h3>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "5px",
                  height: "58px",
                  border: "1px solid rgb(211, 211, 211, 0.4)",
                  borderRadius: "10px",
                }}
              >
                <input
                  style={{ margin: "0 3px 0 10px" }}
                  type="checkbox"
                  name="accessibilityNeeds"
                  checked={knownDestinationData.accessibilityNeeds}
                  onChange={handleCheckboxChange}
                />
                <p style={{ textAlign: "left" }}>
                  I need accessibility-friendly recommendations
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="advancedSelectionCategoryContainer">
          <h3
            style={{
              position: "absolute",
              top: "-8px",
              left: "8px",
              margin: "0",
              fontSize: "13px",
              fontWeight: "bold",
              color: "var(--brand-gold)",
            }}
          >
            TRAVEL PREFERENCES
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent even">
              <h3>Accommodation types:</h3>
              <div className="chipsContainer">
                {knownDestinationDynamicQuestions?.accommodationPreferencesChips?.map(
                  (chip, index) => {
                    return (
                      <div
                        className={
                          isChipSelectedAccommodation(chip)
                            ? "chip selected"
                            : "chip notSelected"
                        }
                        onClick={() => handleChipClickAccommodation(chip)}
                        key={index}
                      >
                        {chip}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
            <div className="multiFormInputContent even">
              <h3>Getting around:</h3>
              <div className="chipsContainer">
                {knownDestinationDynamicQuestions?.transportationPreferencesChips?.map(
                  (chip, index) => {
                    return (
                      <div
                        className={
                          isChipSelectedTransport(chip)
                            ? "chip selected"
                            : "chip notSelected"
                        }
                        onClick={() => handleChipClickTransport(chip)}
                        key={index}
                      >
                        {chip}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="advancedSelectionCategoryContainer">
          <h3
            style={{
              position: "absolute",
              top: "-8px",
              left: "8px",
              margin: "0",
              fontSize: "13px",
              fontWeight: "bold",
              color: "var(--brand-gold)",
            }}
          >
            EXPERIENCE FILTERS
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent long">
              <h3>Any places you'd prefer to skip?</h3>
              <p
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "12px",
                  color: "lightgray",
                }}
              >
                Museums you've already seen, towns visited, etc.
              </p>
              <textarea
                name="placesToAvoid"
                value={knownDestinationData.placesToAvoid}
                className="textAreaSmall"
                placeholder="I've been to Navy Pier and Willis Tower a bunch of times."
                onChange={setFormValues}
              ></textarea>
            </div>
            <div className="multiFormInputContent short">
              <h3>Expand destination?</h3>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "5px",
                  height: "58px",
                  border: "1px solid rgb(211, 211, 211, 0.4)",
                  borderRadius: "10px",
                }}
              >
                <input
                  style={{ margin: "0 3px 0 10px" }}
                  type="checkbox"
                  name="exploreSurroundingAreas"
                  checked={knownDestinationData.exploreSurroundingAreas}
                  onChange={handleCheckboxChange}
                />
                <p style={{ textAlign: "left" }}>
                  Add surrounding areas & day trips
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="advancedSelectionCategoryContainer">
          <h3
            style={{
              position: "absolute",
              top: "-8px",
              left: "8px",
              margin: "0",
              fontSize: "13px",
              fontWeight: "bold",
              color: "var(--brand-gold)",
            }}
          >
            LOYALTY PROGRAMS
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent long">
              <h3>Preferred hotel brands:</h3>
              <textarea
                name="preferredHotelBrands"
                value={knownDestinationData.preferredHotelBrands}
                className="textAreaSmall"
                placeholder="e.g. Marriott, Hilton, Hyatt"
                onChange={setFormValues}
              ></textarea>
            </div>
          </div>
        </div>
      </div>
      <div className="buttonContainer">
        <button
          type="button"
          className="back"
          onClick={() => setCurrentStep(4)}
        >
          Go back
        </button>
        {!showBadWordsAlert && (
          <button type="button" className="next" onClick={() => handleClick()}>
            Show me the results!
          </button>
        )}
        {showBadWordsAlert && <BadWordsAlert />}
        {showFormAlert && <FormAlert />}
        {isModalOpen && (
          <RegisterWithPlan
            setIsModalOpen={setIsModalOpen}
            planType="DESTINATION_KNOWN"
          />
        )}
      </div>
    </div>
  );
}

export default Step5;
