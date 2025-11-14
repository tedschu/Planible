import LightbulbOutlineIcon from "@mui/icons-material/LightbulbOutline";
import CancelIcon from "@mui/icons-material/Cancel";

type ItineraryTipPopupProps = {
  setShowItineraryTip: React.Dispatch<React.SetStateAction<boolean>>;
};

function ItineraryTipPopup({ setShowItineraryTip }: ItineraryTipPopupProps) {
  return (
    <div
      className="itineraryTipPopup"
      onClick={(e) => {
        // Stops the click from also traveling up to the parent div (which sets this to "true")
        e.stopPropagation();
        setShowItineraryTip(false);
      }}
    >
      <div className="itineraryTipTriangle"></div>
      <LightbulbOutlineIcon sx={{ fill: "gold" }} />
      <div className="itineraryTipPopupText">
        <h2>Pro tip</h2>
        <p>
          Your itinerary is fully editable! Click on the edit button at the top
          of your plan to update times, locations, or add new ideas.
        </p>
      </div>

      <CancelIcon
        sx={{
          position: "absolute",
          top: "6px",
          right: "5px",
          fontSize: "18px",
          fill: "rgba(170, 170, 170, 1)",
        }}
      />
    </div>
  );
}

export default ItineraryTipPopup;
