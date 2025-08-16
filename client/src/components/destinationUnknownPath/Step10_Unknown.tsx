import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import RegisterWithPlan from "../RegisterWithPlan";
import { useAuth } from "../../contexts/AuthContext";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import FormAlert from "../FormAlert";
import QuestionProgressBar from "../progress/QuestionProgressBar";

function Step10() {
  const { isLoggedIn } = useAuth();
  const {
    currentStep,
    setCurrentStep,
    userResponses,
    setUserResponses,
    questionPromptsUnknown,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert } = useAppContext();
  const [showFormAlert, setShowFormAlert] = useState(false);

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const tempObj = { ...userResponses };
    tempObj[event.target.name as keyof typeof userResponses] =
      event.target.value;
    setUserResponses(tempObj);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const navigate = useNavigate();

  const openModal = () => {
    setIsModalOpen(true);
  };

  // On "see results" button, first checks for "bad words" and alerts if found
  // Then, if user is logged in, goes to destination plan
  // If not logged in, opens register / login modal
  function handleClick() {
    if (containsBadWords(userResponses.response10)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
      return;
    }

    if (!hasValidResponses()) {
      setShowFormAlert(true);
      setTimeout(() => {
        setShowFormAlert(false);
      }, 3000);
      return;
    }

    if (!isLoggedIn) {
      openModal();
    } else if (isLoggedIn) {
      navigate("/your-destination-plan");
    }
  }

  const hasValidResponses = () => {
    // Check first name, and then loop through userResponses object to ensure all keys have values (e.g. not "")
    for (let i = 1; i <= 10; i++) {
      if (userResponses[`response${i}` as keyof typeof userResponses] === "")
        return false;
    }
    return true;
  };

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  return (
    <>
      <div className="stepContainer">
        <div className="questionImageGridContainer">
          <div></div>
          <h3>{questionPromptsUnknown?.question10}</h3>
          <div></div>
        </div>{" "}
        <form className="userForm" action="">
          <textarea
            autoFocus
            placeholder="My daughter is a vegetarian."
            rows={3}
            value={userResponses.response10}
            name="response10"
            onChange={setFormValues}
            onKeyDown={handleKeyDown}
          />
          <div className="buttonContainer">
            <button
              type="button"
              className="back"
              onClick={() => setCurrentStep(9)}
            >
              Go back
            </button>

            <button
              type="button"
              className="next"
              onClick={() => handleClick()}
            >
              See my travel plan
            </button>
          </div>
        </form>
        <QuestionProgressBar currentStep={currentStep} totalSteps={10} />
        {showBadWordsAlert && <BadWordsAlert />}
        {showFormAlert && <FormAlert />}
        {isModalOpen && (
          <RegisterWithPlan
            setIsModalOpen={setIsModalOpen}
            planType="DESTINATION_UNKNOWN"
          />
        )}
      </div>
    </>
  );
}

export default Step10;
