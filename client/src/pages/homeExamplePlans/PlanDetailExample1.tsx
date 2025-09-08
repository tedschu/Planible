import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Results_Full_Unknown from "../../components/destinationUnknownPath/results/Results_Full_Unknown";
import Results_Full_Known from "../../components/destinationKnownPath/results/Results_Full_Known";
import Header from "../../components/Header";
import { useAppContext } from "../../contexts/AppContext";

function PlanDetailExample1() {
  const { plan, setPlan } = useAppContext();
  const [planError, setPlanError] = useState(false);

  const navigate = useNavigate();

  // Plan
  const planId = 103;

  useEffect(() => {
    getPlanDetail();
  }, []);

  const getPlanDetail = async () => {
    try {
      const response = await fetch(`/api/plans/${planId}/example`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (data) {
        setPlan(data.plan);
      }
    } catch (error) {
      console.error("Error fetching plan:", error);
      setPlanError(true);
    }
  };

  return (
    <>
      {!planError && plan && (
        <div className="resultPageContainer">
          <div className="backgroundImageNoVillage"></div>
          <Header variant="relative" shade="light" />
          <div style={{ margin: "20px 0" }}>
            <button className="getStarted" onClick={() => navigate("/path")}>
              Build your plan
            </button>
          </div>
          {plan && plan.plan_type === "DESTINATION_UNKNOWN" && (
            <Results_Full_Unknown plan={plan} planID={planId} />
          )}
          {plan && plan.plan_type === "DESTINATION_KNOWN" && (
            <Results_Full_Known plan={plan as any} planID={planId} />
          )}
        </div>
      )}

      {planError && (
        <div className="resultPageContainer">
          <h2 style={{ color: "white" }}>
            Oops. Looks like we're having trouble with this.
          </h2>
          <button className="register" onClick={() => navigate("/")}>
            Go back to my plans
          </button>
        </div>
      )}
    </>
  );
}

export default PlanDetailExample1;
