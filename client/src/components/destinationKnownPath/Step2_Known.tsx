import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";
import { useState } from "react";
import { Preview } from "@mui/icons-material";
import CircularColor from "../CircularColor";

function Step2() {
  const {
    currentStep,
    setCurrentStep,
    userResponses,
    setUserResponses,
    questionPromptsKnown,
    knownDestinationData,
    setKnownDestinationData,
    knownDestinationDynamicQuestions,
    setKnownDestinationDynamicQuestions,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert, isLoading, setIsLoading } =
    useAppContext();
  // For the chips:

  // const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
  //   const tempObj = { ...userResponses };
  //   tempObj[event.target.name as keyof typeof userResponses] =
  //     event.target.value;
  //   setUserResponses(tempObj);
  // };

  function handleClick() {
    if (containsBadWords(userResponses.response2)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
      return;
    }

    setIsLoading(true);
    getQuestionThreeChips();
    // setCurrentStep(3);
  }

  const getQuestionThreeChips = async () => {
    try {
      const response = await fetch(
        "/api/geminiAPI/generate-multi-select-budget-question-gemini",
        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            destination: knownDestinationData.destination,
            otherTravelers: knownDestinationData.otherTravelers,
            plansSoFar: knownDestinationData.plansSoFar,
            tripStyleActivities: knownDestinationData.tripStyleActivities,
          }),
        }
      );

      console.log("Here's the Gemini response: ", response);

      if (!response.ok) {
        console.warn(`API call failed with status: ${response.status}`);
        setIsLoading(false);
        setCurrentStep(3);
        return;
      }

      const textData = await response.json();

      if (textData.response_chips) {
        setKnownDestinationDynamicQuestions((prev) => ({
          ...prev,
          budgetPrioritiesChips: textData.response_chips,
        }));
      }

      setIsLoading(false);
      setCurrentStep(3);
    } catch (error) {
      setIsLoading(false);
      setCurrentStep(3);
      console.error(error);
    }
  };

  const handleChipClick = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setKnownDestinationData((prev) => {
      const currentSelections = prev.tripStyleActivities;

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          tripStyleActivities: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          tripStyleActivities: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelected = (chip: string) => {
    // return true or false

    if (knownDestinationData.tripStyleActivities.includes(chip)) {
      return true;
    } else return false;
  };

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  console.log(knownDestinationData);

  return (
    <>
      <div className="stepContainer">
        <div
          className="multiFormContainer"
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <h3>{knownDestinationDynamicQuestions.tripStyleQuestion}</h3>

          <div className="chipsContainer">
            {knownDestinationDynamicQuestions?.tripStyleActivitiesChips?.map(
              (chip, index) => {
                return (
                  <>
                    <div
                      className={
                        isChipSelected(chip)
                          ? "chip selected"
                          : "chip notSelected"
                      }
                      onClick={() => handleChipClick(chip)}
                      key={index}
                    >
                      {chip}
                    </div>
                  </>
                );
              }
            )}
          </div>
          <div className="buttonContainer">
            <button
              type="button"
              className="back"
              onClick={() => setCurrentStep(1)}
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
            {isLoading && <CircularColor />}
          </div>
          <QuestionProgressBar currentStep={currentStep} totalSteps={8} />
        </div>
      </div>
    </>
  );
}

export default Step2;
