import { PlanKnown, Plan } from "../types/types";
import { useNavigate } from "react-router-dom";

type UpgradeProps = {
  plan: PlanKnown | Plan;
  planID: number;
};

function PlanUpgradeBox({ plan, planID }: UpgradeProps) {
  const navigate = useNavigate();

  return (
    <div className="planUpgradeContainer">
      <h2 style={{ fontSize: "22px", margin: "5px 0" }}>
        Unlock your complete travel plan
      </h2>
      <p
        style={{
          width: "90%",
          maxWidth: "550px",
          fontSize: "16px",
          margin: "10px 0 20px 0",
        }}
      >
        You're viewing day 1 of your{" "}
        {plan.plan_data.destination.itinerary.length}-day plan. Unlock the
        complete itinerary, premium features, AND get 1 additional plan to
        create.
      </p>
      <div className="planUpgradeFeatures">
        <li>
          Complete {plan.plan_data.destination.itinerary.length}-day detailed
          itinerary with all activities
        </li>
        <li>All restaurant, accommodation, and activity plans</li>
        <li>Edit your plan to further customize</li>
        <li>Download as PDF for offline access</li>
        <li>Share with your travel companions</li>
        <li>Get 1 bonus plan to plan your next adventure</li>
      </div>
      <button type="button" onClick={() => navigate("/pricing")}>
        View pricing & unlock
      </button>
    </div>
  );
}

export default PlanUpgradeBox;
