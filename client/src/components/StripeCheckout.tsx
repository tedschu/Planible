import { useCallback } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import logo from "../assets/logos/planible_logo_dark_small.webp";
import { useAppContext } from "../contexts/AppContext";
import { ProductType } from "../types/types";
import CancelIcon from "@mui/icons-material/Cancel";

// ************* TODO: REPLACE WITH LIVE KEY FOR PRODUCTION
const stripePromise = loadStripe(
  "pk_live_51RxWGl7RpeDZo5kJBq2bqlR31zjViwXQDPsz1DaUvzeAnredXLfq1i3jaTn4n183ea1V2ypSxlr3AMqpROJumkL300KsSubYwg"
);

function StripeCheckout({ productType }: { productType: ProductType }) {
  const { checkoutData } = useAppContext();

  const routeMap = {
    pay_per_plan: "single",
    pack_10: "pack-10",
    pack_20: "pack-20",
  };

  const route = routeMap[productType];

  const fetchClientSecret = useCallback(() => {
    // Create a Checkout Session
    return fetch(`/api/stripe/create-checkout-session/${route}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: checkoutData.planId,
        stripeReturnValue: checkoutData.stripeReturnVal,
        planType: checkoutData.planType,
      }),
    })
      .then((res) => res.json())
      .then((data) => data.clientSecret);
  }, [
    checkoutData.planId,
    checkoutData.planType,
    checkoutData.stripeReturnVal,
    productType,
  ]);

  const options = { fetchClientSecret };

  console.log(
    "This is plan_id inside the StripeCheckout component: ",
    checkoutData.planId
  );

  return (
    <div className="stripeModalContentContainer">
      {/* <CancelIcon /> */}
      {/* <img
        src={logo}
        alt="Planible logo"
        style={{ width: "130px", margin: "5px 0 20px 0" }}
      /> */}

      <div id="checkout">
        <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
}

export default StripeCheckout;
