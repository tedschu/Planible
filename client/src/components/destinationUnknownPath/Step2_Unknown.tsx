import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";
import { useState } from "react";
import TimelineSlider from "../TimelineSlider";
import CircularColor from "../CircularColor";

function Step2() {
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

  const [answerQuestionsAlert, setAnswerQuestionsAlert] = useState("");

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const key = name as keyof typeof unknownDestinationData;
    const tempObj = { ...unknownDestinationData, [key]: value };
    setUnknownDestinationData(tempObj);
  };

  function handleClick() {
    if (containsBadWords(unknownDestinationData.departingFrom)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
      return;
    }

    if (
      unknownDestinationData.departingFrom === "" ||
      unknownDestinationData.otherTravelers === "" ||
      unknownDestinationData.travelTimeline === ""
    ) {
      setAnswerQuestionsAlert(
        "Please answer all the questions (it really helps!)"
      );
      setTimeout(() => {
        setAnswerQuestionsAlert("");
      }, 3000);
      return;
    }

    setIsLoading(true);
    getQuestionThreeChips();
  }

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  const getQuestionThreeChips = async () => {
    try {
      const response = await fetch(
        "/api/geminiAPI/generate-multi-select-destination-chips-gemini",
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
        setUnknownDestinationDynamicQuestions((prev) => ({
          ...prev,
          destinationPreferencesChips: textData.response_chips,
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

  console.log(unknownDestinationData);

  return (
    <>
      <div className="stepContainer">
        <form className="multiFormContainer" action="">
          <h3 className="formHeader" style={{ color: "var(--brand-gold)" }}>
            Tell us a few key details:
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent even">
              <h3>When are you hoping to travel?</h3>
              <textarea
                name="travelTimeline"
                value={unknownDestinationData.travelTimeline}
                className="textAreaSmall"
                autoFocus
                placeholder="Likely late next summer..."
                onChange={setFormValues}
              ></textarea>
            </div>
            <div className="multiFormInputContent even">
              <h3>
                For how many days{" "}
                <span style={{ color: "white", fontWeight: "normal" }}>
                  (estimated)
                </span>
                ?
              </h3>
              <div className="timelineSliderContainer">
                <TimelineSlider />
              </div>
            </div>
          </div>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent long">
              <h3>Who will you travel with?</h3>
              <textarea
                name="otherTravelers"
                value={unknownDestinationData.otherTravelers}
                onChange={setFormValues}
                className="textAreaSmall"
                placeholder="Me and my brother George"
              ></textarea>
            </div>
            <div className="multiFormInputContent short">
              <h3>Departing from:</h3>
              <textarea
                name="departingFrom"
                value={unknownDestinationData.departingFrom}
                onChange={setFormValues}
                className="textAreaSmall"
                placeholder="New York City"
                onKeyDown={handleKeyDown}
              ></textarea>
            </div>
          </div>

          <div className="buttonContainer">
            {!showBadWordsAlert &&
              !isLoading &&
              answerQuestionsAlert === "" && (
                <>
                  <button
                    type="button"
                    className="back"
                    onClick={() => setCurrentStep(1)}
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
            {showBadWordsAlert && <BadWordsAlert />}
            {isLoading && <CircularColor />}
            {answerQuestionsAlert !== "" && (
              <div
                style={{
                  backgroundColor: "red",
                  color: "white",
                  padding: "5px",
                  borderRadius: "8px",
                }}
              >
                {answerQuestionsAlert}
              </div>
            )}
          </div>

          <QuestionProgressBar currentStep={currentStep} totalSteps={5} />
        </form>
      </div>
    </>
  );
}

export default Step2;
