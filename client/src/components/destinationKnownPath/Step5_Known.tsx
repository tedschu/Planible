import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";

function Step5() {
  const {
    currentStep,
    setCurrentStep,
    userResponses,
    setUserResponses,
    questionPromptsKnown,
    knownDestinationData,
    setKnownDestinationData,
    knownDestinationDynamicQuestions,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert } = useAppContext();

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const key = name as keyof typeof knownDestinationData;
    const tempObj = { ...knownDestinationData, [key]: value };
    setKnownDestinationData(tempObj);
  };

  function handleClick() {
    if (containsBadWords(userResponses.response5)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
    } else {
      setCurrentStep(6);
    }
  }

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setKnownDestinationData((prev) => ({
      ...prev,
      accessibilityNeeds: event.target.checked,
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

  console.log(knownDestinationData);

  return (
    <>
      <div className="stepContainer" style={{ marginTop: "70px" }}>
        <div
          className="multiFormContainer"
          // onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <p style={{ color: "white", fontSize: "16px" }}>
            Last question (optional, but recommended):
          </p>
          <h3 style={{ margin: "5px 0", color: "var(--brand-gold)" }}>
            Customize your trip further?
          </h3>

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
                        <>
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
                        </>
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
                        <>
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
                        </>
                      );
                    }
                  )}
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
              <button
                type="button"
                className="next"
                onClick={() => handleClick()}
              >
                Next step
              </button>
            )}
            {showBadWordsAlert && <BadWordsAlert />}
          </div>
          <QuestionProgressBar currentStep={currentStep} totalSteps={8} />
        </div>
      </div>
    </>
  );
}

export default Step5;
