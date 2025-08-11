import { containsBadWords } from "../../utils/containsBadWords";
import BadWordsAlert from "../BadWordsAlert";
import { useAppContext } from "../../contexts/AppContext";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import QuestionProgressBar from "../QuestionProgressBar";

function Step1() {
  const {
    currentStep,
    setCurrentStep,
    userResponses,
    setUserResponses,
    questionPromptsKnown,
    knownDestinationData,
    setKnownDestinationData,
  } = useQuestionsResponses();
  const { showBadWordsAlert, setShowBadWordsAlert } = useAppContext();

  // const [showTipBox, setShowTipBox] = useState(true);

  const setFormValues = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const key = name as keyof typeof knownDestinationData;
    const tempObj = { ...knownDestinationData, [key]: value };
    setKnownDestinationData(tempObj);
  };

  function handleClick() {
    if (containsBadWords(knownDestinationData.plansSoFar)) {
      setShowBadWordsAlert(true);
      setTimeout(() => {
        setShowBadWordsAlert(false);
      }, 3000);
    } else {
      setCurrentStep(2);
    }
  }

  // Handle Enter key to trigger Next step
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // Prevents new line
      handleClick(); // Calls the same function as the Next step button
    }
  };

  console.log(knownDestinationData);

  return (
    <>
      <div className="stepContainer">
        <form className="multiFormContainer" action="">
          <h3 className="formHeader" style={{ color: "var(--brand-gold)" }}>
            Tell us about your trip so far:
          </h3>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent even">
              <h3>Where are you going?</h3>
              <textarea
                name="destination"
                value={knownDestinationData.destination}
                className="textAreaSmall"
                autoFocus
                placeholder="Kauai and Maui, HI"
                onChange={setFormValues}
              ></textarea>
            </div>
            <div className="multiFormInputContent even">
              <h3>Leaving from:</h3>
              <textarea
                name="departingFrom"
                value={knownDestinationData.departingFrom}
                onChange={setFormValues}
                className="textAreaSmall"
                placeholder="Cincinnati"
              ></textarea>
            </div>
          </div>
          <div className="multiFormInputBlock">
            <div className="multiFormInputContent short">
              <h3>Dates / date ranges:</h3>
              <textarea
                name="datesTraveling"
                value={knownDestinationData.datesTraveling}
                onChange={setFormValues}
                className="textAreaSmall"
                placeholder="Last week of August"
              ></textarea>
            </div>
            <div className="multiFormInputContent long">
              <h3>Who are you traveling with?</h3>
              <textarea
                name="otherTravelers"
                value={knownDestinationData.otherTravelers}
                onChange={setFormValues}
                className="textAreaSmall"
                placeholder="My partner, Ella, and our kids Jon (8) and Oscar (5)"
              ></textarea>
            </div>
          </div>
          <div className="multiFormInputPlansContainer">
            <h3>
              Any big plans you’ve made, or things you know you’d like to do?
            </h3>
            <textarea
              placeholder="We really want to drive up the road to Hana in Maui, and also check out the volcano. The kids love to snorkel. We don't have a lot planned in Kaui yet."
              rows={3}
              value={knownDestinationData.plansSoFar}
              name="plansSoFar"
              onChange={setFormValues}
              onKeyDown={handleKeyDown}
              className="textAreaBig"
            />
          </div>

          <div className="buttonContainer">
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
        </form>
      </div>
    </>
  );
}

export default Step1;
