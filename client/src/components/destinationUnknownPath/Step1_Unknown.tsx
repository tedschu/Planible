import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../progress/QuestionProgressBar";
import { useState, useEffect } from "react";
import QuestionDetailTooltip from "../QuestionDetailTooltip";

function Step1() {
  const {
    currentStep,
    setCurrentStep,
    unknownDestinationData,
    setUnknownDestinationData,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert } = useAppContext();

  const [answerQuestionsAlert, setAnswerQuestionsAlert] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const hasSeenQuestionTooltip = localStorage.getItem(
      "hasSeenQuestionTooltip"
    );
    if (!hasSeenQuestionTooltip) {
      setShowTooltip(true);
    }
  }, []);

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const key = name as keyof typeof unknownDestinationData;
    const tempObj = { ...unknownDestinationData, [key]: value };
    setUnknownDestinationData(tempObj);
  };

  function handleClick() {
    if (containsBadWords(unknownDestinationData.travelMotivation)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
      return;
    }

    if (unknownDestinationData.travelMotivation === "") {
      setAnswerQuestionsAlert("Please answer the question (it really helps!)");
      setTimeout(() => {
        setAnswerQuestionsAlert("");
      }, 3000);
      return;
    }

    setCurrentStep(2);
  }

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  return (
    <div className="stepContainer">
      <div className="multiFormContainer">
        {showTooltip && (
          <QuestionDetailTooltip setShowTooltip={setShowTooltip} />
        )}
        <h3
          style={{ width: "90%", maxWidth: "700px", margin: "15px 0 15px 0" }}
        >
          What's drawing you to travel right now?{" "}
          <span style={{ color: "white", fontWeight: "normal" }}>
            Are you looking to celebrate something special, escape from routine,
            or is there a particular experience that's been calling to you?
          </span>
        </h3>
      </div>
      <form className="userForm" action="">
        <textarea
          autoFocus
          placeholder="We're celebrating our anniversary and want to go somewhere that we've never been before...someplace that's not too crowded, with a lot of history and culture. We just want to relax, maybe check out some good off-the-beaten-path restaurants and historic scenery."
          rows={3}
          value={unknownDestinationData.travelMotivation}
          name="travelMotivation"
          onChange={setFormValues}
          onKeyDown={handleKeyDown}
        />
        <div className="buttonContainerStep1">
          {!showBadWordsAlert && answerQuestionsAlert === "" && (
            <button
              type="button"
              className="next"
              onClick={() => handleClick()}
            >
              Next step
            </button>
          )}

          {showBadWordsAlert && <BadWordsAlert />}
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
      </form>
      <QuestionProgressBar currentStep={currentStep} totalSteps={5} />
    </div>
  );
}

export default Step1;
