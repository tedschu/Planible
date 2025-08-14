import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";
import CircularColor from "../CircularColor";

function Step4() {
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
    setCurrentStep(5);
  }

  const handleChipClick = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setUnknownDestinationData((prev) => {
      const currentSelections = prev.experiencePreferences;

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          experiencePreferences: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          experiencePreferences: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelected = (chip: string) => {
    // return true or false

    if (unknownDestinationData.experiencePreferences.includes(chip)) {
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

  return (
    <>
      <div className="stepContainer">
        <div
          className="multiFormContainer"
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <h3>What types of experiences are you most excited about?</h3>

          <div className="chipsContainer">
            {unknownDestinationDynamicQuestions?.experiencePreferencesChips?.map(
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
                  onClick={() => setCurrentStep(3)}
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

export default Step4;
