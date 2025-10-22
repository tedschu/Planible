import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Results_Full_Unknown from "../components/destinationUnknownPath/results/Results_Full_Unknown";
import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";
import Results_Pre_Known from "../components/destinationKnownPath/results/Results_Pre_Known";
import Results_Pre_Unknown from "../components/destinationUnknownPath/results/Results_Pre_Unknown";
import Header from "../components/Header";
import { useAppContext } from "../contexts/AppContext";
import { useAdminAuth } from "../contexts/AdminAuthContext";

function PlanDetail() {
  const { plan_id } = useParams();
  const {
    plan,
    setPlan,
    setAppState,
    showCheckoutModal,
    setShowCheckoutModal,
  } = useAppContext();
  const [planError, setPlanError] = useState(false);

  const { isAdminLoggedIn } = useAdminAuth();

  const navigate = useNavigate();

  const planId = parseInt(plan_id || "0");

  useEffect(() => {
    // async function to load the page based on:
    // (1) if session_id is present (post Stripe purchase), then make sequential calls (await) to load data in proper order
    // (2) if session_id is NOT present (normal plan load), then just call checkPlanIds() to get plan data

    const initializePage = async () => {
      setAppState("REDIRECT");
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get("session_id");

      // This path is post Stripe purchase (there are Stripe params on URL)
      if (sessionId) {
        try {
          console.log("SessionId is true??..");

          // Calls Stripe function to return status of checkout (returns "complete" or "open")
          const checkoutStatus = await verifyCheckoutSuccess(sessionId);

          // If Stripe checkout didn't complete or errored ("open"), re-open checkout modal
          if (checkoutStatus && checkoutStatus.status === "open") {
            setShowCheckoutModal(true);
            await checkPlanIds();
            // If Stripe DID complete ("complete" status)...
          } else if (checkoutStatus && checkoutStatus.status === "complete") {
            setShowCheckoutModal(false);
            // ...update DB "is_paid" column to "true"
            await updatePlanPurchaseData(planId);
            // ...then get plan data (including updated 'true' value in is_paid)
            const planData = await getPlanDetail();

            // Send confirmation email to customer
            if (
              checkoutStatus.customer_email &&
              planData?.plan?.photos_first_destination?.[0]
            ) {
              sendCustomerConfirmationEmail(
                checkoutStatus.customer_email,
                planId,
                planData.plan.photos_first_destination[0],
                planData.plan.plan_data.destination.location,
                checkoutStatus.cart_amount
              );
            }
          }
        } catch (error) {
          console.error("Error handling checkout:", error);
          setPlanError(true);
        } finally {
          // This removes all params from the URL after the Stripe functions return
          // This way, if a user shares the URL, they won't share with the ?params (thus causing re-send of confirm email)
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
        // If there is no session_id (normal page load flow, not post-purchase), just check ID and load plan data
      } else {
        const planResult = await checkPlanIds();
        console.log("This is planResult in PlanDetail: ", planResult);

        // If it's been 28+ days since the last plan view, re-call function to update the thumbnails
        const needsRefreshedThumbnails =
          !planResult.plan.last_viewed ||
          Date.now() - new Date(planResult.plan.last_viewed).getTime() >
            28 * 24 * 60 * 60 * 1000;

        if (needsRefreshedThumbnails) {
          (async () => {
            const firstThumbnails = await getThumbnails(
              planResult.plan.plan_data.destination,
              planResult.plan.plan_id,
              "destination"
            );

            // Re-calls function for a second_destination if it is present (for Unknown plans)
            let secondThumbnails = null;
            if (planResult.plan.plan_data.second_destination) {
              secondThumbnails = await getThumbnails(
                planResult.plan.plan_data.destination,
                planResult.plan.plan_id,
                "second_destination"
              );
            }

            const finalPlan = secondThumbnails?.plan || firstThumbnails?.plan;
            console.log("Here is finalPlan: ", finalPlan);
            if (finalPlan) {
              console.log("Updating state after adding thumbnails...``  `");
              setPlan(finalPlan);
            }
          })();
        }
      }
    };

    initializePage();
  }, [plan_id]);

  // When the checkout modal is visible, this locks scrolling (applies overflow: hidden) on body
  useEffect(() => {
    if (showCheckoutModal) {
      document.body.classList.add("removeScroll");
      document.documentElement.classList.add("removeScroll");
    } else {
      document.body.classList.remove("removeScroll");
      document.documentElement.classList.remove("removeScroll");
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove("removeScroll");
      document.documentElement.classList.remove("removeScroll");
    };
  }, [showCheckoutModal]);

  // Gets all plan IDs that the user has access to
  const checkPlanIds = async () => {
    try {
      if (isAdminLoggedIn) {
        const planData = await getPlanDetail();
        return planData;
      }

      // If the plan has been shared publicly, grab planDetail
      if (await getPublicShareStatus()) {
        const planData = await getPlanDetailPublic();
        return planData;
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
        const planData = await getPlanDetail();
        return planData;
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

      return data;
    } catch (error) {
      console.error("Error fetching plan:", error);
      setPlanError(true);
    }
  };

  // For publicly shared plans (no auth)
  const getPlanDetailPublic = async () => {
    try {
      const response = await fetch(`/api/plans/public/${plan_id}`, {
        method: "GET",
        headers: {
          "Content-type": "application/json",
        },
      });

      const data = await response.json();

      if (data) {
        setPlan(data.plan);
      }

      return data;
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

      return await response.json();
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
    destination: string,
    cart_amount: number
  ) => {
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
          cart_amount: Number(cart_amount),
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

  const getPublicShareStatus = async () => {
    try {
      const response = await fetch(
        `/api/plans/get-public-share-status/${planId}`,
        {
          method: "GET",
          headers: {
            "Content-type": "application/json",
          },
        }
      );

      if (!response.ok) return false;

      const data = await response.json();

      return data.shared_publicly === true;
    } catch (error) {
      console.error("Error:", error);
      return false;
    }
  };

  // On subsequent viewing of a plan (not immediately post-purchase), this re-calls for thumbnails from Places API
  // API does not allow / recommend caching, as images / URLs update frequently
  // This function should ONLY be called when the user re-visits a plan (not post-purchase)
  const getThumbnails = async (
    destination: string,
    planId: number,
    destination_type: string
  ) => {
    try {
      console.log("Calling for thumbnail images...");
      console.log(
        "Here are the passed variables: ",
        destination,
        planId,
        destination_type
      );
      const response = await fetch(
        "/api/google-places-api/get-thumbnail-images",
        {
          method: "POST",
          keepalive: true,
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            destination: destination,
            planId: planId,
            destination_type: destination_type,
          }),
        }
      );

      const data = await response.json();
      console.log(
        "This is data from response in thumbnailPromise call: ",
        data
      );

      if (data.success) {
        return { success: true, plan: data.plan };
      }

      return null;

      // if (data.success) {
      //   console.log(
      //     "Thumbnails have returned and plan state is being updated..."
      //   );
      //   //
      //   setPlan({ ...data.plan });
      // }
    } catch (error) {
      console.error(error);
      return null;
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
        <div className="resultPageContainer">
          <div className="backgroundImageNoVillage"></div>
          <Header variant="relative" shade="light" />
          {/* {typeof plan.plan_id === "number" && showCheckoutModal && (
            <StripeCheckout
              plan_id={plan.plan_id}
              closeCheckoutModal={() => setShowCheckoutModal(false)}
            />
          )} */}
          {plan && plan.plan_type === "DESTINATION_UNKNOWN" && (
            <Results_Pre_Unknown
              plan={plan}
              hasResponse={true}
              // openCheckoutModal={() => {
              //   window.scrollTo({ top: 0, behavior: "instant" });
              //   setShowCheckoutModal(true);
              // }}
            />
          )}
          {plan && plan.plan_type === "DESTINATION_KNOWN" && (
            <Results_Pre_Known
              plan={plan as any}
              hasResponse={true}
              // openCheckoutModal={() => {
              //   window.scrollTo({ top: 0, behavior: "instant" });
              //   setShowCheckoutModal(true);
              // }}
            />
          )}
        </div>
      )}

      {planError && (
        <div className="resultPageContainer backgroundImageFixed">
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
