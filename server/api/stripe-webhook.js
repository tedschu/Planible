import express from "express";
const router = express.Router();
import Stripe from "stripe";
import { sendEmailNotification } from "./emails.js";

const stripe = new Stripe(process.env.STRIPE_API_KEY);

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

router.post(
  "/",
  express.raw({ type: "application/json" }),
  async (request, response) => {
    let event = request.body;

    console.log("Inside the stripe webhook function...");
    console.log("THis is event: ", event);
    console.log("this is request: ", request);

    const signature = request.headers["stripe-signature"];
    try {
      event = stripe.webhooks.constructEvent(
        request.body,
        signature,
        endpointSecret
      );

      console.log("Event built successfully: ", event);
    } catch (error) {
      console.log("Webhook signature verification failed");
      return response.sendStatus(400);
    }

    console.log("this is the stripe event after constructevent: ", event);
    console.log(
      "This is the JSON stringify'd version: ",
      JSON.stringify(event, null, 2)
    );

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        console.log("Here is session: ", session);

        await sendEmailNotification(session);

        break;

      default:
        console.log(`Unexpected event type: ${event.type}`);
        break;
    }

    response.json({ received: true });
  }
);

export default router;
