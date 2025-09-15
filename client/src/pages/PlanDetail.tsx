import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Results_Full_Unknown from "../components/destinationUnknownPath/results/Results_Full_Unknown";
import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";
import Results_Pre_Known from "../components/destinationKnownPath/results/Results_Pre_Known";
import Results_Pre_Unknown from "../components/destinationUnknownPath/results/Results_Pre_Unknown";
import Header from "../components/Header";
import { useAppContext } from "../contexts/AppContext";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import StripeCheckout from "../components/StripeCheckout";
import { Preview } from "@mui/icons-material";

function PlanDetail() {
  const { plan_id } = useParams();
  const { plan, setPlan, setAppState } = useAppContext();
  const [planError, setPlanError] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const { isAdminLoggedIn } = useAdminAuth();

  const navigate = useNavigate();

  const planId = parseInt(plan_id || "0");

  useEffect(() => {
    setAppState("REDIRECT");
    checkPlanIds();

    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get("session_id");

    if (sessionId) {
      verifyCheckoutSuccess(sessionId);
    }
  }, [plan_id]);

  useEffect(() => {
    if (showCheckoutModal) {
      // When modal is open, add class to body
      document.body.classList.add("body-no-scroll");
    } else {
      // When modal is closed, remove class from body
      document.body.classList.remove("body-no-scroll");
    }

    // Cleanup function to ensure the class is removed when the component unmounts
    return () => {
      document.body.classList.remove("body-no-scroll");
    };
  }, [showCheckoutModal]);

  // Gets all plan IDs that the user has access to
  const checkPlanIds = async () => {
    try {
      if (isAdminLoggedIn) {
        await getPlanDetail();
        return;
      }
      const response = await fetch("/api/users/my-accessible-plans", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      // Checks to see if user has access to planId
      if (data.includes(planId)) {
        await getPlanDetail();
      } else {
        setPlanError(true);
      }
    } catch (error) {
      setPlanError(true);
    }
  };

  const getPlanDetail = async () => {
    try {
      const response = await fetch(`/api/plans/${plan_id}`, {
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

  const verifyCheckoutSuccess = async (sessionId: string) => {
    try {
      const response = await fetch(
        `/api/stripe/session-status?session_id=${sessionId}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      const data = await response.json();

      console.log("Here is data inside verifyCheckout function:", data);

      if (data.status === "open") {
        // remount embedded checkout (there was an error or payment didn't complete)
      } else if (data.status === "complete") {
        setPlan((prev) => (prev ? { ...prev, is_paid: true } : prev));
        // TODO: FUNCTION CALL TO ROUTE THAT UPDATES DB "IS_PAID" FIELD
        if (planId) {
          updatePlanPurchaseData(planId);
        }

        // Pull fresh plan data to ensure it's loaded on email function call
        const planResponse = await fetch(`/api/plans/${planId}`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        });

        const freshPlanData = await planResponse.json();
        console.log(
          "Here is freshPlanData:",
          freshPlanData,
          freshPlanData.plan.photos_first_destination?.[0]
        );

        if (
          data.customer_email &&
          freshPlanData?.plan?.photos_first_destination?.[0]
        ) {
          sendCustomerConfirmationEmail(
            data.customer_email,
            planId,
            freshPlanData.plan.photos_first_destination[0],
            freshPlanData.plan.plan_data.destination.location
          );
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const updatePlanPurchaseData = async (plan_id: number) => {
    console.log("Updating DB fields for post-purchase...");
    try {
      const response = await fetch(
        `/api/stripe/${plan_id}/update-paid-status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error, status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      console.error(error);
    }
  };

  const sendCustomerConfirmationEmail = async (
    email: string,
    plan_id: number,
    imgUrl: string,
    destination: string
  ) => {
    console.log(
      "Here are the passed values inside of sendCustomerConfirmEmail:",
      email,
      plan_id,
      imgUrl,
      destination
    );
    try {
      const response = await fetch("/api/emails/send-purchase-confirmation", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          planId: plan_id,
          imgUrl: imgUrl,
          destination: destination,
        }),
      });

      if (!response.ok)
        throw new Error(`HTTP error status: ${response.status}`);

      const data = await response.json();

      console.log("Here is data within sendCustomerConfirmationEmail:", data);

      return data;
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {/* Renders paid (Full) plan */}
      {!planError && plan && plan.is_paid && (
        <div className="resultPageContainer">
          <div className="backgroundImageNoVillage"></div>
          <Header variant="relative" shade="light" />
          {plan && plan.plan_type === "DESTINATION_UNKNOWN" && (
            <Results_Full_Unknown plan={plan} planID={planId} />
          )}
          {plan && plan.plan_type === "DESTINATION_KNOWN" && (
            <Results_Full_Known plan={plan as any} planID={planId} />
          )}
        </div>
      )}

      {/* Renders unpaid (preview) plan */}
      {!planError && plan && !plan.is_paid && (
        <div
          className={
            showCheckoutModal
              ? "resultPageContainer removeScroll"
              : "resultPageContainer"
          }
        >
          <div className="backgroundImageNoVillage"></div>
          <Header variant="relative" shade="light" />
          {typeof plan.plan_id === "number" && showCheckoutModal && (
            <StripeCheckout
              plan_id={plan.plan_id}
              closeCheckoutModal={() => setShowCheckoutModal(false)}
            />
          )}
          {plan && plan.plan_type === "DESTINATION_UNKNOWN" && (
            <Results_Pre_Unknown
              plan={plan}
              hasResponse={true}
              openCheckoutModal={() => {
                window.scrollTo({ top: 0, behavior: "instant" });
                setShowCheckoutModal(true);
              }}
            />
          )}
          {plan && plan.plan_type === "DESTINATION_KNOWN" && (
            <Results_Pre_Known
              plan={plan as any}
              hasResponse={true}
              openCheckoutModal={() => {
                window.scrollTo({ top: 0, behavior: "instant" });
                setShowCheckoutModal(true);
              }}
            />
          )}
        </div>
      )}

      {planError && (
        <div className="resultPageContainer">
          <h2 style={{ color: "white" }}>
            It looks like you don't have access to this plan.
          </h2>
          <button className="register" onClick={() => navigate("/me")}>
            Go back to my plans
          </button>
        </div>
      )}
    </>
  );
}

export default PlanDetail;
