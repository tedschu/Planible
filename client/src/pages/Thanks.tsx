import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../contexts/AppContext";
import Header from "../components/Header";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import {
  KnownDestinationDataTypes,
  UnknownDestinationDataTypes,
} from "../types/types";
import logo from "../assets/logos/planible_airplane_logo.webp";

type StoredUserResponseData = {
  knownDestinationData?: KnownDestinationDataTypes;
  unknownDestinationData?: UnknownDestinationDataTypes;
  planType: "KNOWN" | "UNKNOWN";
};

function Thanks() {
  const navigate = useNavigate();
  const { plan, checkoutData, setCheckoutData } = useAppContext();
  const {
    knownDestinationData,
    setKnownDestinationData,
    unknownDestinationData,
    setUnknownDestinationData,
  } = useQuestionsResponses();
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

  const purchaseDataKey = {
    999: {
      price: 9.99,
      plans: 1,
      packageType: "PAY_PER_PLAN",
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

      console.log(storedUserResponseData);

      // Sets the user response data back into state:
      if (storedUserResponseData) {
        if (
          storedUserResponseData.planType === "KNOWN" &&
          storedUserResponseData.knownDestinationData
        ) {
          setKnownDestinationData(storedUserResponseData.knownDestinationData);
        } else if (
          storedUserResponseData.planType === "UNKNOWN" &&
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
          console.log("Here is checkoutData: ", checkoutData);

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

            // Update the User and Order tables with order data:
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
        navigate("/account");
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

      if (!response.ok) {
        throw new Error(`HTTP error, status: ${response.status}`);
      }

      const data = await response.json();
      console.log(data);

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

  console.log(purchaseConfirmationData);
  console.log(checkoutData);

  const handlePlanClick = () => {
    const storedData = getStoredPlanData();

    if (storedData?.planType === "KNOWN") {
      navigate("/your-plan");
    } else if (storedData?.planType === "UNKNOWN") {
      navigate("/your-destination-plan");
    } else {
      navigate("/path");
    }
  };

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
      <div className="thanksContentContainer">
        <h1>Thanks so much for using Planible!</h1>
        <img src={logo} style={{ width: "100px", margin: "15px 0" }} alt="" />
        <div className="thanksConfirmationBox">
          <h2 style={{ fontWeight: "bold", margin: "10px" }}>
            Order confirmation
          </h2>
          <p>
            Amount paid:{" "}
            <span className="thanksBoldText">
              ${purchaseConfirmationData.amount_total}
            </span>
          </p>
          {purchaseConfirmationData.discount_amount && (
            <p>{purchaseConfirmationData.discount_amount} discount applied</p>
          )}
          <p>
            Plans ordered:{" "}
            <span className="thanksBoldText">
              {purchaseConfirmationData.plans_ordered}
            </span>
          </p>
          <p>
            Email confirmation sent to:{" "}
            <span className="thanksBoldText">
              {purchaseConfirmationData.customer_email}
            </span>
          </p>
          <p>Please use these plans within 1 year.</p>
        </div>

        <div className="thanksButtonContainer">
          {checkoutData.stripeReturnVal === "to_results_loading" && (
            <button className="thanksButtonPlan" onClick={handlePlanClick}>
              Go to my plan
            </button>
          )}
          {checkoutData.stripeReturnVal === "to_plan" && (
            <button
              className="thanksButtonPlan"
              onClick={() => navigate("/me")}
            >
              View my plans
            </button>
          )}
          {checkoutData.stripeReturnVal === "to_path_selector" && (
            <button
              className="thanksButtonPlan"
              onClick={() => navigate("/path")}
            >
              Start a plan
            </button>
          )}
          <button
            className="thanksButtonAccount"
            onClick={() => navigate("/account")}
          >
            View my account
          </button>
        </div>
      </div>
    </div>
  );
}

export default Thanks;
