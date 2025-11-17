import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

import { ProductType } from "../types/types";

// ************* TODO: REPLACE WITH LIVE KEY FOR PRODUCTION
const stripePromise = loadStripe(
  "pk_live_51RxWGl7RpeDZo5kJBq2bqlR31zjViwXQDPsz1DaUvzeAnredXLfq1i3jaTn4n183ea1V2ypSxlr3AMqpROJumkL300KsSubYwg"
);

function StripeCheckout({ productType }: { productType: ProductType }) {
  const routeMap = {
    pay_per_plan: "single",
    pack_10: "pack-10",
    pack_20: "pack-20",
    pack_3: "pack-3",
    pack_5: "pack-5",
  };

  const route = routeMap[productType];

  const fetchClientSecret = () => {
    // Create a Checkout Session
    return fetch(`/api/stripe/create-checkout-session/${route}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => data.clientSecret);
  };

  const options = { fetchClientSecret };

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
