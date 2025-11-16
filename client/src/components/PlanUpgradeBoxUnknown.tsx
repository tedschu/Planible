import { PlanKnown, Plan } from "../types/types";
import { useNavigate } from "react-router-dom";

type UpgradeProps = {
  plan: PlanKnown | Plan;
  planID: number;
};

function PlanUpgradeBoxUnknown({ plan, planID }: UpgradeProps) {
  const navigate = useNavigate();

  return (
    <div className="planUpgradeContainer" style={{ margin: "30px 0" }}>
      <h2 style={{ fontSize: "22px", margin: "5px 0" }}>Unlock Full Access</h2>
      <p
        style={{
          width: "90%",
          maxWidth: "550px",
          fontSize: "16px",
          margin: "10px 0 0 0",
        }}
      >
        See complete itineraries for both Addis Ababa and{" "}
        {plan?.plan_data?.destination?.location}, plus editing, downloads, and
        sharing.
      </p>

      <button type="button" onClick={() => navigate("/pricing")}>
        View pricing & unlock
      </button>
    </div>
  );
}

export default PlanUpgradeBoxUnknown;
