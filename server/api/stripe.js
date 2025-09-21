import Stripe from "stripe";
import verifyToken from "../utilities/verifyToken.mjs";
import pkg from "@prisma/client";

const { PrismaClient } = pkg;

const prisma = new PrismaClient();

//creates an instance of the Stripe class

// ********************* TODO: REPLACE WITH LIVE API KEY FOR PRODUCTION *************************
const stripe = new Stripe(process.env.TEST_STRIPE_API_KEY);

import express from "express";

const router = express.Router();

// Creates a checkout session, returning a "client_secret" key to pass to frontend, which will use the key to load the checkout view.
router.post("/create-checkout-session", async (req, res) => {
  const { plan_id } = req.body;

  if (!plan_id) {
    res.status(400).send({ error: "plan_id is required." });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          // ******** TODO: UPDATE WITH PRICE_ID FROM LIVE / PRODUCTION STRIPE VIEW
          price: "price_1S6agM8KJ3EB4eNg3rfzkFkt",
          quantity: 1,
        },
      ],
      mode: "payment",
      return_url: `${process.env.FRONTEND_URL}/plans/${plan_id}?session_id={CHECKOUT_SESSION_ID}`,
      automatic_tax: { enabled: true },
      allow_promotion_codes: true,
    });

    res.send({ clientSecret: session.client_secret });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

router.get("/session-status", verifyToken, async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.query.session_id);

  console.log("THis is session within session-status call: ", session);

  res.send({
    status: session.status,
    payment_status: session.payment_status,
    customer_email: session.customer_details.email,
    session_id: session.session_id,
    cart_amount: session.amount_total, // will show 0 if a coupon was applied
  });
});

// Updates "is_paid" column to "true" and status to "completed" when a user purhcases a plan
router.patch("/:plan_id/update-paid-status", verifyToken, async (req, res) => {
  const plan_id = parseInt(req.params.plan_id);

  if (!plan_id) {
    return res.status(400).send({ error: "plan_id is required" });
  }

  try {
    const updatedPlan = await prisma.plan.update({
      where: {
        id: plan_id,
      },
      data: {
        is_paid: true,
        status: "COMPLETED",
      },
    });

    res.json({
      success: true,
      is_paid: updatedPlan.is_paid,
      status: updatedPlan.status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: error.message });
  }
});

export default router;
