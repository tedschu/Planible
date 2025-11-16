import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";

interface UpgradePromptProps {
  setShowUpgradePrompt: React.Dispatch<React.SetStateAction<boolean>>;
}

function UpgradePrompt({ setShowUpgradePrompt }: UpgradePromptProps) {
  const navigate = useNavigate();

  return (
    <div className="upgradePromptContainer">
      <div className="upgradePromptSubContainer upgradeLeft">
        <ErrorOutlineIcon />
        <p style={{ fontSize: "14px" }}>
          Like this plan? Unlock the full itinerary plus editing, downloads, and
          sharing.
        </p>
      </div>
      <div className="upgradePromptSubContainer upgradeRight">
        <button
          className="upgradePromptButton"
          onClick={() => navigate("/pricing")}
        >
          View pricing
        </button>
        <CloseIcon onClick={() => setShowUpgradePrompt(false)} />
      </div>
    </div>
  );
}

export default UpgradePrompt;
