import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import ModeEditIcon from "@mui/icons-material/ModeEdit";
import { useAppContext } from "../contexts/AppContext";
import { Destination, PlanKey, PlanType } from "../types/types";
import AdminEditPlan from "./components/AdminEditPlan";

type UserPlan = {
  plan_data: {
    destination: Destination;
    second_destination: Destination;
  };
  plan_type: string;
  photos_first_destination: string[];
  photos_second_destination: string[];
  created_at: string;
  id: number;
  shared_with: string[];
  user_id: number;
  user_first_name: string;
  user_email: string;
};

function AdminPlans() {
  const [userPlans, setUserPlans] = useState<UserPlan[]>([]);
  const [adminPlanData, setAdminPlanData] = useState({
    planCount: null,
  });
  const {
    // isShareModalOpen,
    // setIsShareModalOpen,
    // setPlanShareData,
    // setPlan,
    revisedPlan,
    setRevisedPlan,
    isAdminEditModalOpen,
    setIsAdminEditModalOpen,
  } = useAppContext();

  const navigate = useNavigate();

  useEffect(() => {
    getAllPlans();
  }, []);

  const openEditModal = (
    id: number,
    planData: Destination,
    planKey: string,
    planType: string
  ) => {
    setRevisedPlan((prevState) => ({
      ...prevState,
      plan_id: id,
      plan_data: planData,
      plan_type: planType as PlanType, // CHANGE THIS
      plan_key: planKey as PlanKey,
      user_feedback: "",
    }));

    setIsAdminEditModalOpen(true);
  };

  const getAllPlans = async () => {
    try {
      const response = await fetch("/admin/plans/all-plans", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setAdminPlanData({
          planCount: data.total,
        });
        setUserPlans(data.plansFormattedDates);
      }
    } catch (error) {}
  };

  console.log(revisedPlan);

  return (
    <>
      <div className="genPageContainer">
        {isAdminEditModalOpen && <AdminEditPlan />}

        <div className="backgroundImage"></div>
        <div className="genContentContainerWide">
          <h1>{adminPlanData.planCount} plans created so far</h1>

          <textarea name="" id=""></textarea>

          {userPlans.map((plan, index) => {
            return (
              <div className="myAccountPlanContainer" key={index}>
                <img
                  src={plan.photos_first_destination[0]}
                  alt=""
                  style={{ width: "200px" }}
                  onClick={() => navigate(`/plans/${plan.id}`)}
                />
                <div
                  className="myAccountPlanText"
                  style={{ textAlign: "left" }}
                >
                  <h2>
                    {plan.plan_data.destination.location}{" "}
                    <span
                      style={{ color: "blue", cursor: "pointer" }}
                      onClick={() =>
                        openEditModal(
                          plan.id,
                          plan.plan_data.destination,
                          "destination",
                          plan.plan_type
                        )
                      }
                    >
                      [EDIT]
                    </span>
                  </h2>
                  {plan.plan_data.second_destination && (
                    <h2>
                      {plan.plan_data.second_destination.location}{" "}
                      <span
                        style={{ color: "blue", cursor: "pointer" }}
                        onClick={() =>
                          openEditModal(
                            plan.id,
                            plan.plan_data.second_destination,
                            "second_destination",
                            plan.plan_type
                          )
                        }
                      >
                        [EDIT]
                      </span>
                    </h2>
                  )}

                  <li>Created on: {plan.created_at.split(",")[0]}</li>
                  <li>Created by: {plan.user_email}</li>
                  <li>Plan ID: {plan.id}</li>
                  <li>Plan type: {plan.plan_type}</li>
                  <li>User ID: {plan.user_id}</li>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default AdminPlans;
