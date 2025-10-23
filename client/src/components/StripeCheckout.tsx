import { useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import { StripeReturnValue, PlanType } from "../types/types";
import logo from "../assets/logos/planible_logo_dark_small.webp";
import CancelIcon from "@mui/icons-material/Cancel";

// ************* TODO: REPLACE WITH LIVE KEY FOR PRODUCTION
const stripePromise = loadStripe(
  "pk_live_51RxWGl7RpeDZo5kJBq2bqlR31zjViwXQDPsz1DaUvzeAnredXLfq1i3jaTn4n183ea1V2ypSxlr3AMqpROJumkL300KsSubYwg"
);

function StripeCheckout({
  plan_id,
  closeCheckoutModal,
  // Specifies whether Stripe redirects to PlanDetail OR Results post-purchase
  stripeReturnValue,
  planType,
}: {
  plan_id: number;
  closeCheckoutModal: () => void;
  stripeReturnValue: StripeReturnValue;
  planType: PlanType;
}) {
  const fetchClientSecret = useCallback(() => {
    // Create a Checkout Session
    return fetch("/api/stripe/create-checkout-session/single", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: plan_id,
        stripeReturnValue: stripeReturnValue,
        planType: planType,
      }),
    })
      .then((res) => res.json())
      .then((data) => data.clientSecret);
  }, [plan_id]);

  const options = { fetchClientSecret };

  console.log("This is plan_id inside the StripeCheckout component: ", plan_id);

  return (
    <div className="stripeModalOverlay">
      <div className="stripeModalContentContainer">
        <CancelIcon
          onClick={() => closeCheckoutModal()}
          style={{
            position: "absolute",
            top: "5px",
            left: "5px",
            fill: "gray",
          }}
        />
        <img
          src={logo}
          alt="Planible logo"
          style={{ width: "130px", margin: "5px 0 20px 0" }}
        />

        <div id="checkout">
          <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>
    </div>
  );
}

export default StripeCheckout;
