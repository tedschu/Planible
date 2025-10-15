import CancelIcon from "@mui/icons-material/Cancel";

type QuestionDetailTooltipProps = {
  setShowTooltip: (show: boolean) => void;
};

function QuestionDetailTooltip({ setShowTooltip }: QuestionDetailTooltipProps) {
  const handleDismissTooltip = () => {
    localStorage.setItem("hasSeenQuestionTooltip", "true");
    setShowTooltip(false);
  };

  return (
    <div className="questionTooltipContainer">
      <h2>Details matter!</h2>
      <p>The more you share, the better your plans will be.</p>
      <CancelIcon
        onClick={() => handleDismissTooltip()}
        sx={{
          fill: "white",
          position: "absolute",
          top: "3px",
          right: "7px",
          width: "18px",
        }}
      />
    </div>
  );
}

export default QuestionDetailTooltip;
