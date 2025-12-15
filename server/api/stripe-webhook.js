import express from "express";
const router = express.Router();
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_API_KEY);

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

router.post(
  "/stripe-webhook",
  express.raw({ type: "application/json" }),
  (request, response) => {
    let event = request.body;

    console.log("Inside the stripe webhook function...");
    console.log("this is the stripe event initially: ", event);

    if (endpointSecret) {
      const signature = request.headers["stripe-signature"];
      try {
        event = stripe.webhooks.constructEvent(
          request.body,
          signature,
          endpointSecret
        );
      } catch (error) {
        console.log("Webhook signature verification failed");
        return response.sendStatus(400);
      }
    }

    console.log("this is the stripe event after constructevent: ", event);

    switch (event.type) {
      case "checkout.session.completed":
        console.log("We got the right event type:");
        console.log(event.type);
        break;

      default:
        console.log(`Unexpected event type: ${event.type}`);
        break;
    }

    response.json({ received: true });
  }
);

export default router;
