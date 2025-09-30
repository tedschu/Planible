import CancelIcon from "@mui/icons-material/Cancel";

type PlanEditTooltipProps = {
  setShowTooltip: (show: boolean) => void;
};

function PlanEditTooltip({ setShowTooltip }: PlanEditTooltipProps) {
  const handleDismissTooltip = () => {
    localStorage.setItem("hasSeenTooltip", "true");
    setShowTooltip(false);
  };

  return (
    <div className="tooltipContainer">
      <h2>Do more with your travel plans</h2>
      <p>
        Edit to customize further, invite + share with others, and download!
      </p>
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

export default PlanEditTooltip;
