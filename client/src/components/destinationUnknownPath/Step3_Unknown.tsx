import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";
import CircularColor from "../CircularColor";

function Step3() {
  const {
    currentStep,
    setCurrentStep,
    userResponses,
    setUserResponses,
    questionPromptsUnknown,
    unknownDestinationData,
    setUnknownDestinationData,
    unknownDestinationDynamicQuestions,
    setUnknownDestinationDynamicQuestions,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert, isLoading, setIsLoading } =
    useAppContext();

  function handleClick() {
    setIsLoading(true);
    getQuestionFourChips();
  }

  const handleChipClick = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setUnknownDestinationData((prev) => {
      const currentSelections = prev.destinationPreferences;

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          destinationPreferences: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          destinationPreferences: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelected = (chip: string) => {
    // return true or false

    if (unknownDestinationData.destinationPreferences.includes(chip)) {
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

  const getQuestionFourChips = async () => {
    try {
      const response = await fetch(
        "/api/geminiAPI/generate-multi-select-experience-chips-gemini",
        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            travelMotivation: unknownDestinationData.travelMotivation,
            departingFrom: unknownDestinationData.departingFrom,
            datesTraveling: unknownDestinationData.travelTimeline,
            otherTravelers: unknownDestinationData.otherTravelers,
            destinationPreferences:
              unknownDestinationData.destinationPreferences,
          }),
        }
      );

      console.log("Here's the Gemini response: ", response);

      if (!response.ok) {
        console.warn(`API call failed with status: ${response.status}`);
        setIsLoading(false);
        setCurrentStep(4);
        return;
      }

      const textData = await response.json();

      if (textData.response_chips) {
        setUnknownDestinationDynamicQuestions((prev) => ({
          ...prev,
          experiencePreferencesChips: textData.response_chips,
        }));
      }

      setIsLoading(false);
      setCurrentStep(4);
    } catch (error) {
      setIsLoading(false);
      setCurrentStep(4);
      console.error(error);
    }
  };

  return (
    <>
      <div className="stepContainer">
        <div
          className="multiFormContainer"
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <h3>What aspects of travel do you prioritize spending on?</h3>

          <div className="chipsContainer">
            {unknownDestinationDynamicQuestions?.destinationPreferencesChips?.map(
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
            {!isLoading && (
              <>
                <button
                  type="button"
                  className="back"
                  onClick={() => setCurrentStep(2)}
                >
                  Go back
                </button>

                <button
                  type="button"
                  className="next"
                  onClick={() => handleClick()}
                >
                  Next step
                </button>
              </>
            )}
            {isLoading && <CircularColor />}
          </div>
          <QuestionProgressBar currentStep={currentStep} totalSteps={5} />
        </div>
      </div>
    </>
  );
}

export default Step3;
