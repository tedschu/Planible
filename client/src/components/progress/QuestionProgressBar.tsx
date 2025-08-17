type ProgressBarTypes = {
  currentStep: number;
  totalSteps: number;
};

function QuestionProgressBar({ currentStep, totalSteps }: ProgressBarTypes) {
  const progressPercent = ((currentStep / totalSteps) * 100).toFixed(0) + "%";

  return (
    <>
      <div
        className="progressBarContainer"
        style={{ width: "55%", maxWidth: "350px", margin: "20px 0 0 0" }}
      >
        <h2 style={{ color: "var(--brand-gold)", margin: "2px" }}>
          {progressPercent}
        </h2>
        <div
          className="progressBarBackground"
          style={{
            width: "100%",
            height: "8px",
            backgroundColor: "rgb(212, 178, 79, 0.4)",
            borderRadius: "12px",
          }}
        >
          <div
            className="progressBar"
            style={{
              width: `${progressPercent}`,
              height: "100%",
              backgroundColor: "var(--brand-gold)",
              borderRadius: "12px",
              color: "white",
            }}
          ></div>
        </div>
      </div>
    </>
  );
}

export default QuestionProgressBar;
