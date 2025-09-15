import React, { useCallback, useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import logo from "../assets/logos/planible_logo_dark_small.webp";
import CancelIcon from "@mui/icons-material/Cancel";
import { Cancel } from "@mui/icons-material";

// ************* TODO: REPLACE WITH LIVE KEY FOR PRODUCTION
const stripePromise = loadStripe(
  "pk_test_51S6a1K8KJ3EB4eNgspe6U6DjPlA7CTFott6XG0mZgScIufCNn5HlBR6R8fgnnXAEpLs2CzUvajBQrI6Dy526ALAs00CWMC7ZOt"
);

function StripeCheckout({
  plan_id,
  closeCheckoutModal,
}: {
  plan_id: number;
  closeCheckoutModal: () => void;
}) {
  const fetchClientSecret = useCallback(() => {
    // Create a Checkout Session
    return fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        plan_id: plan_id,
      }),
    })
      .then((res) => res.json())
      .then((data) => data.clientSecret);
  }, [plan_id]);

  const options = { fetchClientSecret };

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
