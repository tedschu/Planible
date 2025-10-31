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
        <p style={{ fontSize: "12px" }}>
          Like this plan? Purchase credits to edit it, generate more
          destinations, and unlock full customization.
        </p>
      </div>
      <div className="upgradePromptSubContainer upgradeRight">
        <button
          className="upgradePromptButton"
          onClick={() => navigate("/pricing")}
        >
          Get Credits
        </button>
        <CloseIcon onClick={() => setShowUpgradePrompt(false)} />
      </div>
    </div>
  );
}

export default UpgradePrompt;
