import CloseIcon from "@mui/icons-material/Close";
import LockIcon from "@mui/icons-material/Lock";
import { useNavigate } from "react-router-dom";

interface FeaturePromptProps {
  setShowEditFeatureModal: React.Dispatch<React.SetStateAction<boolean>>;
}

function EditFeaturePopup({ setShowEditFeatureModal }: FeaturePromptProps) {
  const navigate = useNavigate();

  return (
    <div className="editFeaturePopupContainer">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <LockIcon sx={{ fill: "#1d4ed8", fontSize: "40px" }} />

        <CloseIcon onClick={() => setShowEditFeatureModal(false)} />
      </div>
      <div className="editFeatureText">
        <h3 style={{ fontSize: "18px", margin: "0 0 5px 0" }}>
          Unlock all features
        </h3>
        <p>
          Plan editing, sharing, and downloading plans is available for paid
          users. Unlock this feature to refine and customize your vacation
          recommendations on this plan and all future plans.
        </p>
      </div>
      <button
        className="editFeatureButton"
        style={{ color: "white" }}
        onClick={() => navigate("/pricing")}
      >
        View pricing
      </button>
    </div>
  );
}

export default EditFeaturePopup;
