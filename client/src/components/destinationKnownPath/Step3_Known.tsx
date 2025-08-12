import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";

function Step3() {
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
    const tempObj = { ...userResponses };
    tempObj[event.target.name as keyof typeof userResponses] =
      event.target.value;
    setUserResponses(tempObj);
  };

  function handleClick() {
    if (containsBadWords(userResponses.response3)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
    } else {
      setCurrentStep(4);
    }
  }

  const handleChipClick = (chip: string) => {
    // If chip exists in state, Add chip name / value to knownDestinationData.tripStyleActivities array
    // Otherwise, remove from array

    setKnownDestinationData((prev) => {
      const currentSelections = prev.budgetPriorities;

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          budgetPriorities: currentSelections.filter((item) => item !== chip),
        };
      } else {
        return {
          ...prev,
          budgetPriorities: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelected = (chip: string) => {
    // return true or false

    if (knownDestinationData.budgetPriorities.includes(chip)) {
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
          <h3>What aspects of travel do you prioritize spending on?</h3>

          <div className="chipsContainer">
            {knownDestinationDynamicQuestions?.budgetPrioritiesChips?.map(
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
              onClick={() => setCurrentStep(2)}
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
          <QuestionProgressBar currentStep={currentStep} totalSteps={5} />
        </div>
      </div>
    </>
  );
}

export default Step3;
