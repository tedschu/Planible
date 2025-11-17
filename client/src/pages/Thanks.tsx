import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../contexts/AppContext";
import Header from "../components/Header";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import {
  KnownDestinationDataTypes,
  PlanType,
  RedirectData,
  RedirectValue,
  UnknownDestinationDataTypes,
} from "../types/types";
import { useAuth } from "../contexts/AuthContext";

type StoredUserResponseData = {
  knownDestinationData?: KnownDestinationDataTypes;
  unknownDestinationData?: UnknownDestinationDataTypes;
  planType: PlanType;
  redirectValue: RedirectValue;
};

function Thanks() {
  const navigate = useNavigate();
  const { userInfo, setUserInfo } = useAuth();
  const { setAppState } = useAppContext();
  const { setKnownDestinationData, setUnknownDestinationData } =
    useQuestionsResponses();
  const [purchaseConfirmationData, setPurchaseConfirmationData] = useState<{
    customer_email: string;
    amount_total: number | null;
    discount_amount: number | null;
    amount_subtotal: number | null;
    plans_ordered: number | null;
  }>({
    customer_email: "",
    amount_total: null,
    discount_amount: null,
    amount_subtotal: null,
    plans_ordered: null,
  });

  const [redirectData, setRedirectData] = useState<RedirectData>({
    unknownDestinationData: undefined,
    knownDestinationData: undefined,
    redirectValue: null,
    planType: null,
  });

  const purchaseDataKey = {
    900: {
      price: 9.0,
      plans: 1,
      packageType: "PAY_PER_PLAN",
    },
    1800: {
      price: 18.0,
      plans: 3,
      packageType: "PACK_3",
    },
    2500: {
      price: 25.0,
      plans: 5,
      packageType: "PACK_5",
    },
    3999: {
      price: 39.99,
      plans: 10,
      packageType: "PACK_10",
    },
    5999: {
      price: 59.99,
      plans: 20,
      packageType: "PACK_20",
    },
  };

  useEffect(() => {
    const initializePage = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get("session_id");

      // Gets the user response data for the plan from localStorage:
      const storedUserResponseData = getStoredPlanData();

      // Set storedUserResponseData into redirectData, which will govern the buttons that are rendered on the page (e.g. where to go next)
      if (storedUserResponseData) {
        setRedirectData(storedUserResponseData);
      }

      console.log("Here is storedUserResponseData: ", storedUserResponseData);

      // Sets the user response data back into state:
      if (storedUserResponseData) {
        if (
          storedUserResponseData.planType === "DESTINATION_KNOWN" &&
          storedUserResponseData.knownDestinationData
        ) {
          setKnownDestinationData(storedUserResponseData.knownDestinationData);
        } else if (
          storedUserResponseData.planType === "DESTINATION_UNKNOWN" &&
          storedUserResponseData.unknownDestinationData
        ) {
          setUnknownDestinationData(
            storedUserResponseData.unknownDestinationData
          );
        }
      }

      // This path is post Stripe purchase (there are Stripe params on URL)
      if (sessionId) {
        try {
          // Calls Stripe function to return status of checkout (returns "complete" or "open")
          const checkoutStatus = await verifyCheckoutSuccess(sessionId);

          console.log("This is checkoutStatus from Stripe: ", checkoutStatus);

          // If Stripe checkout didn't complete or errored ("open"), re-open checkout modal
          if (checkoutStatus && checkoutStatus.status === "open") {
            alert(
              "It looks like the order didn't go through. Please try again."
            );

            // Redirects to /pricing page after 4 seconds
            setTimeout(() => {
              navigate("/pricing");
            }, 4000);

            // If Stripe DID complete ("complete" status)...
          } else if (checkoutStatus && checkoutStatus.status === "complete") {
            console.log("Stripe return came back as COMPLETE...");
            const priceAndQuantity =
              purchaseDataKey[
                checkoutStatus.amount_subtotal as keyof typeof purchaseDataKey
              ];

            // Set data from Stripe return msg to display to user:
            setPurchaseConfirmationData({
              customer_email: checkoutStatus.customer_email,
              amount_total: checkoutStatus.cart_amount / 100,
              amount_subtotal: priceAndQuantity.price,
              discount_amount: checkoutStatus.total_discount / 100,
              plans_ordered: priceAndQuantity.plans,
            });

            console.log("about to updatePurchaseData...");
            // Update the User and Order tables with order data, and update userInfo state:
            updatePurchaseData(
              priceAndQuantity.plans,
              priceAndQuantity.packageType,
              checkoutStatus.stripe_order_id,
              checkoutStatus.cart_amount,
              checkoutStatus.total_discount
            );
          }
        } catch (error) {
          console.error("Error handling checkout:", error);
          alert(
            "There was an error verifying your order. Please contact support (support@planible.co)."
          );

          //   setPlanError(true);
        } finally {
          // This removes all params from the URL after the Stripe functions return

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
        // If there is no session_id, redirect user to the /account page where the user can see their order history
      } else {
        // TODO: REMOVE THIS (USED IN TESTING):
        // navigate("/account");
      }
    };

    initializePage();
  }, []);

  const getStoredPlanData = (): StoredUserResponseData | null => {
    try {
      const stored = localStorage.getItem("pendingPlanData");
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Failed to parse stored plan data:", error);
      return null;
    }
  };

  const updatePurchaseData = async (
    plans_purchased_in_order: number,
    package_purchased: string,
    stripe_order_id: string,
    amount_paid: number,
    discount_amount: number
  ) => {
    try {
      const response = await fetch("/api/users/update-purchase-data", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          plans_purchased_in_order,
          package_purchased,
          stripe_order_id,
          amount_paid,
          discount_amount,
        }),
      });

      console.log("Here is response from updatePurchasedata: ", response);

      if (!response.ok) {
        throw new Error(`HTTP error, status: ${response.status}`);
      }

      const data = await response.json();
      console.log("This is the data from updatePurchasedata: ", data);

      // TODO: UPDATE USERINFO HERE
      setUserInfo({
        firstName: data.updatedUser.first_name,
        email: data.updatedUser.email,
        id: data.updatedUser.id,
        plansPurchasedTotal: data.updatedUser.plans_purchased_total,
        plansRemainingCurrent: data.updatedUser.plans_remaining_current,
        purchaserType: data.updatedUser.purchaser_type,
        subscriptionExpiresAt: data.updatedUser.subscription_expires_at,
        freePlansGenerated: data.updatedUser.free_plans_generated,
      });

      return data;
    } catch (error) {
      console.error(error);
      throw error;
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

  console.log("This is purchaseConfirmData: ", purchaseConfirmationData);
  console.log("this is redirectData: ", redirectData);

  const handlePlanClick = () => {
    if (redirectData?.planType === "DESTINATION_KNOWN") {
      setAppState("LOADING");
      navigate("/your-plan");
    } else if (redirectData?.planType === "DESTINATION_UNKNOWN") {
      setAppState("LOADING");
      navigate("/your-destination-plan");
    } else {
      navigate("/path");
    }
  };

  console.log(redirectData);

  return (
    // TODO: go to "account" to always seen an upt-odate count

    // Routes:
    // IF a user needs to build a plan (came from step5), show button to navigate to proper page IF (stripe_return_value === "to_results_loading")
    // IF a user is buying from a plan (stripe_return_value === "to_plan"), just take them to "/me" to view plans
    // IF a user buys directly from homepage (e.g. goes to /pricing, stripe_return_value === "to_path_selector"), take to "/path"
    // ALWAYS show account page

    // TODO: UNCOMMENT LINE 148 NAVIGATE('/ACCOUNT')
    <div className="thanksContainer">
      <Header variant="header-fixed" shade="light" />
      {/* Checkbox */}

      <div className="thanksTopContainer">
        <div
          style={{
            width: "80px",
            height: "80px",
            margin: "0 auto 24px",
            background: "linear-gradient(135deg, #4CAF50 0%, #45a049 100%)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 24px rgba(76, 175, 80, 0.3)",
            animation: "scaleIn 0.5s ease-out",
          }}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <h1 style={{ margin: 0, fontSize: "30px", color: "white" }}>
          You're all set!
        </h1>
        <h2
          style={{
            margin: "10px 0 30px 0",
            color: "lightgray",
            fontSize: "18px",
          }}
        >
          Thanks for choosing Planible
        </h2>
      </div>
      <div className="thanksContentContainer">
        {/* <img src={logo} style={{ width: "100px", margin: "15px 0" }} alt="" /> */}
        <div className="thanksCreditsBox">
          <p style={{ color: "white", fontSize: "16px" }}>
            In total, you now have
          </p>
          <h2 style={{ color: "white", fontSize: "28px" }}>
            {userInfo.plansRemainingCurrent === 1
              ? `${userInfo.plansRemainingCurrent} plan credit`
              : `${userInfo.plansRemainingCurrent} plan credits`}
          </h2>
        </div>
        <hr style={{ color: "white" }} />
        <div className="thanksConfirmationBox">
          <h3 style={{ marginBottom: "10px", fontWeight: "bold" }}>
            ORDER SUMMARY
          </h3>
          <div className="thanksSummaryRow">
            <p>Amount paid: </p>
            <p>
              <span className="thanksBoldText">
                ${purchaseConfirmationData?.amount_total}
              </span>
            </p>
          </div>
          {purchaseConfirmationData?.discount_amount && (
            <div className="thanksSummaryRow">
              <p style={{ color: "green" }}>Discount applied:</p>
              <p style={{ color: "green" }}>
                ${purchaseConfirmationData?.discount_amount}
              </p>
            </div>
          )}
          <div className="thanksSummaryRow">
            <p>Plans in this order: </p>
            <p>
              <span className="thanksBoldText">
                {purchaseConfirmationData?.plans_ordered}
              </span>
            </p>
          </div>
        </div>
        <div className="thanksBottomContainer">
          <p style={{ fontSize: "14px", color: "gray" }}>
            Confirmation sent to:
          </p>
          <p style={{ fontSize: "16px", margin: "5px 0 15px 0" }}>
            {purchaseConfirmationData?.customer_email}
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "gray",
              fontStyle: "italic",
            }}
          >
            Valid 1 year from date of purchase.
          </p>
        </div>
      </div>
      <div className="thanksButtonContainer">
        <h2
          style={{
            color: "white",
            margin: "0",
            fontWeight: "normal",
            fontSize: "16px",
          }}
        >
          What's next?
        </h2>
        {redirectData?.redirectValue === "to_results_loading" && (
          <button className="thanksButtonPlan" onClick={handlePlanClick}>
            Go to my plan
          </button>
        )}
        {redirectData?.redirectValue === "to_plan" ||
          (!redirectData.redirectValue && (
            <button
              className="thanksButtonPlan"
              onClick={() => navigate("/me")}
            >
              View my plans
            </button>
          ))}
        {redirectData?.redirectValue === "to_path_selector" ||
          (!redirectData.redirectValue && (
            <button
              className="thanksButtonPlan"
              onClick={() => navigate("/path")}
            >
              Start a plan
            </button>
          ))}
        <button
          className="thanksButtonAccount"
          onClick={() => navigate("/account")}
        >
          View my account
        </button>
      </div>
    </div>
  );
}

export default Thanks;
