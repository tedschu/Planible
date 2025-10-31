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
          You're viewing your free plan. Purchase credits to generate additional
          recommendations and unlock plan editing.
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
