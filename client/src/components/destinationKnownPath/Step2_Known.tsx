import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../progress/QuestionProgressBar";

import CircularColor from "../progress/CircularColor";

function Step2() {
  const {
    currentStep,
    setCurrentStep,
    knownDestinationData,
    setKnownDestinationData,
    knownDestinationDynamicQuestions,
    setKnownDestinationDynamicQuestions,
  } = useQuestionsResponses();
  const { showBadWordsAlert, isLoading, setIsLoading } = useAppContext();
  // For the chips:

  // const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
  //   const tempObj = { ...userResponses };
  //   tempObj[event.target.name as keyof typeof userResponses] =
  //     event.target.value;
  //   setUserResponses(tempObj);
  // };

  function handleClick() {
    setIsLoading(true);
    getQuestionThreeChips();
    // setCurrentStep(3);
  }

  const getQuestionThreeChips = async () => {
    try {
      const response = await fetch(
        "/api/geminiAPI/generate-multi-select-experience-question-gemini",
        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            destination: knownDestinationData.destination,
            otherTravelers: knownDestinationData.otherTravelers,
            plansSoFar: knownDestinationData.plansSoFar,
            dayStructurePreferences:
              knownDestinationData.dayStructurePreferences,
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
          experiencePrioritiesChips: textData.response_chips,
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
    // If chip exists in state, Add chip name / value to knownDestinationData.dayStructurepReferences array
    // Otherwise, remove from array

    setKnownDestinationData((prev) => {
      const currentSelections = prev.dayStructurePreferences;

      if (currentSelections.includes(chip)) {
        return {
          ...prev,
          dayStructurePreferences: currentSelections.filter(
            (item) => item !== chip
          ),
        };
      } else {
        return {
          ...prev,
          dayStructurePreferences: [...currentSelections, chip],
        };
      }
    });
  };

  const isChipSelected = (chip: string) => {
    // return true or false

    if (knownDestinationData.dayStructurePreferences.includes(chip)) {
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
          <h3>
            {knownDestinationDynamicQuestions.dayStructurePreferencesQuestion}
          </h3>

          <div className="chipsContainerSmall">
            {knownDestinationDynamicQuestions?.dayStructurePreferencesChips?.map(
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
          <QuestionProgressBar currentStep={currentStep} totalSteps={5} />
        </div>
      </div>
    </>
  );
}

export default Step2;
