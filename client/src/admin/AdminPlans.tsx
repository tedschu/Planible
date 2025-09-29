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
  modified_count: number;
  is_paid: boolean;
};

function AdminPlans() {
  const [userPlans, setUserPlans] = useState<UserPlan[]>([]);
  const [adminPlanData, setAdminPlanData] = useState({
    planCount: null,
  });
  const [searchValue, setSearchValue] = useState("");
  const [selectorValue, setSelectorValue] = useState("plan_id");
  const [errorMessage, setErrorMessage] = useState("");
  const {
    // isShareModalOpen,
    // setIsShareModalOpen,
    // setPlanShareData,
    // setPlan,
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
      modified_count: prevState?.modified_count ?? 0,
    }));

    setIsAdminEditModalOpen(true);
  };

  const getAllPlans = async () => {
    try {
      const response = await fetch("/admin/plans/most-recent-plans", {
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

  const getPlanById = async () => {
    try {
      const response = await fetch(
        `/admin/plans/plan-search-id/${searchValue}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      if (!response.ok) {
        setErrorMessage("Plan ID not found");
        setTimeout(() => {
          setErrorMessage("");
        }, 3000);
        return;
      }

      const data = await response.json();

      setUserPlans(data);

      console.log(data);
    } catch (error) {
      console.error(error);
    }
  };

  const getPlanByEmail = async () => {
    try {
      const response = await fetch(
        `/admin/plans/plan-search-email/${searchValue}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      if (!response.ok) {
        setErrorMessage("Email not found");
        setTimeout(() => {
          setErrorMessage("");
        }, 3000);
        return;
      }

      const data = await response.json();

      setUserPlans(data.plansFormattedDates);

      console.log(data);
    } catch (error) {
      console.error(error);
    }
  };

  interface HandleSearchEvent extends React.FormEvent<HTMLFormElement> {}

  //
  const handleSearch = (event: HandleSearchEvent): void => {
    event.preventDefault();

    if (searchValue === "") {
      getAllPlans();
      return;
    }

    if (selectorValue === "plan_id") {
      getPlanById();
    } else if (selectorValue === "user_email") {
      getPlanByEmail();
    }
  };

  interface HandleInputEvent extends React.ChangeEvent<HTMLInputElement> {}

  const handleInput = (event: HandleInputEvent): void => {
    setSearchValue(event.target.value);
  };

  console.log(userPlans);

  return (
    <>
      <div className="genPageContainer">
        {isAdminEditModalOpen && <AdminEditPlan />}

        {/* <div className="backgroundImage"></div> */}
        <div className="genContentContainerWide">
          <h1>{adminPlanData.planCount} plans created so far</h1>

          <form
            className="searchContainer"
            style={{ display: "flex", gap: "10px" }}
            onSubmit={handleSearch}
          >
            <input
              type="text"
              placeholder="search..."
              value={searchValue}
              onChange={handleInput}
            />

            <select
              name="searchSelector"
              id="searchSelector"
              value={selectorValue}
              onChange={(e) => setSelectorValue(e.target.value)}
            >
              <option value="plan_id">Plan ID</option>
              <option value="user_email">User email</option>
            </select>

            <button type="submit">Search</button>
          </form>

          {errorMessage !== "" && (
            <div
              style={{
                backgroundColor: "red",
                padding: "5px",
                borderRadius: "8px",
                margin: "5px 0",
                fontSize: "12px",
              }}
            >
              {errorMessage}
            </div>
          )}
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
                  <li>Purchased? {plan.is_paid ? "Yes" : "No"}</li>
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
