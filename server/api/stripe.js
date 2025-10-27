import Stripe from "stripe";
import verifyToken from "../utilities/verifyToken.mjs";
import pkg from "@prisma/client";

const { PrismaClient } = pkg;

const prisma = new PrismaClient();

//creates an instance of the Stripe class

// ********************* TODO: REPLACE WITH LIVE API KEY FOR PRODUCTION *************************
const stripe = new Stripe(process.env.STRIPE_API_KEY);

import express from "express";

const router = express.Router();

// Creates a checkout session for single ($9 plans), returning a "client_secret" key to pass to frontend, which will use the key to load the checkout view.
router.post("/create-checkout-session/single", async (req, res) => {
  // TODO: Needs a param that specifies whether the session should return to the plan (e.g. bought from preview screen) OR to the loading screen ("Results", e.g. bought plan or subscription in advance)
  const { plan_id, stripeReturnValue, planType } = req.body;

  if (!stripeReturnValue)
    res.status(400).send({ error: "No stripeReturnValue included..." });

  try {
    // let returnUrl;

    // // Sets the return URL for Stripe (e.g. where to go post-purchase)
    // // Accounts for whether the purchase happened in the free plan preview screen where plan data is already generated (go "to_plan") or in login / prior to plan submit (go "to_results_loading" screen)
    // // Also accounts for the different routes / URLs for "unknown" vs. "known" plans (e.g. a known destination plan routes to "/your-plan")
    // if (stripeReturnValue === "to_plan") {
    //   returnUrl = `${process.env.FRONTEND_URL}/plans/${plan_id}?session_id={CHECKOUT_SESSION_ID}`;
    // } else if (stripeReturnValue === "to_results_loading") {
    //   if (planType === "DESTINATION_KNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   } else if (planType === "DESTINATION_UNKNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-destination-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   }
    // } else if (stripeReturnValue === "to_path_selector") {
    //   returnUrl = `${process.env.FRONTEND_URL}/path?session_id={CHECKOUT_SESSION_ID}`;
    // }

    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          // ******** TODO: UPDATE WITH PRICE_ID FROM LIVE / PRODUCTION STRIPE VIEW
          price: "price_1S6Bnk7RpeDZo5kJzXP0ucTD",
          quantity: 1,
        },
      ],
      mode: "payment",
      return_url: `${process.env.FRONTEND_URL}/thanks?session_id={CHECKOUT_SESSION_ID}`,
      automatic_tax: { enabled: true },
      allow_promotion_codes: true,
    });

    res.send({ clientSecret: session.client_secret });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Creates a checkout session for 10-pack ($39 plans), returning a "client_secret" key to pass to frontend, which will use the key to load the checkout view.
router.post("/create-checkout-session/pack-10", async (req, res) => {
  const { plan_id, stripeReturnValue, planType } = req.body;

  if (!stripeReturnValue)
    res.status(400).send({ error: "No stripeReturnValue included..." });

  try {
    // let returnUrl;

    // console.log("HEre is stripereturnvalue: ", stripeReturnValue);
    // // Sets the return URL for Stripe (e.g. where to go post-purchase)
    // // Accounts for whether the purchase happened in the free plan preview screen where plan data is already generated (go "to_plan") or in login / prior to plan submit (go "to_results_loading" screen)
    // // Also accounts for the different routes / URLs for "unknown" vs. "known" plans (e.g. a known destination plan routes to "/your-plan")
    // if (stripeReturnValue === "to_plan") {
    //   returnUrl = `${process.env.FRONTEND_URL}/plans/${plan_id}?session_id={CHECKOUT_SESSION_ID}`;
    // } else if (stripeReturnValue === "to_results_loading") {
    //   if (planType === "DESTINATION_KNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   } else if (planType === "DESTINATION_UNKNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-destination-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   }
    // } else if (stripeReturnValue === "to_path_selector") {
    //   returnUrl = `${process.env.FRONTEND_URL}/path?session_id={CHECKOUT_SESSION_ID}`;
    // }

    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          // ******** TODO: UPDATE WITH PRICE_ID FROM LIVE / PRODUCTION STRIPE VIEW
          price: "price_1SLMAR7RpeDZo5kJmh5cDPyq",
          quantity: 1,
        },
      ],
      mode: "payment",
      return_url: `${process.env.FRONTEND_URL}/thanks?session_id={CHECKOUT_SESSION_ID}`,
      automatic_tax: { enabled: true },
      allow_promotion_codes: true,
    });

    res.send({ clientSecret: session.client_secret });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Creates a checkout session for 20-pack ($59), returning a "client_secret" key to pass to frontend, which will use the key to load the checkout view.
router.post("/create-checkout-session/pack-20", async (req, res) => {
  // TODO: Needs a param that specifies whether the session should return to the plan (e.g. bought from preview screen) OR to the loading screen ("Results", e.g. bought plan or subscription in advance)
  const { plan_id, stripeReturnValue, planType } = req.body;

  if (!stripeReturnValue)
    res.status(400).send({ error: "No stripeReturnValue included..." });

  try {
    // let returnUrl;

    // // Sets the return URL for Stripe (e.g. where to go post-purchase)
    // // Accounts for whether the purchase happened in the free plan preview screen where plan data is already generated (go "to_plan") or in login / prior to plan submit (go "to_results_loading" screen)
    // // Also accounts for the different routes / URLs for "unknown" vs. "known" plans (e.g. a known destination plan routes to "/your-plan")
    // if (stripeReturnValue === "to_plan") {
    //   returnUrl = `${process.env.FRONTEND_URL}/plans/${plan_id}?session_id={CHECKOUT_SESSION_ID}`;
    // } else if (stripeReturnValue === "to_results_loading") {
    //   if (planType === "DESTINATION_KNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   } else if (planType === "DESTINATION_UNKNOWN") {
    //     returnUrl = `${process.env.FRONTEND_URL}/your-destination-plan?session_id={CHECKOUT_SESSION_ID}`;
    //   }
    // } else if (stripeReturnValue === "to_path_selector") {
    //   returnUrl = `${process.env.FRONTEND_URL}/path?session_id={CHECKOUT_SESSION_ID}`;
    // }

    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          // ******** TODO: UPDATE WITH PRICE_ID FROM LIVE / PRODUCTION STRIPE VIEW
          price: "price_1SLMCR7RpeDZo5kJZIurTJBJ",
          quantity: 1,
        },
      ],
      mode: "payment",
      return_url: `${process.env.FRONTEND_URL}/thanks?session_id={CHECKOUT_SESSION_ID}`,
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

  // console.log("THis is session within session-status call: ", session);

  res.send({
    status: session.status,
    payment_status: session.payment_status,
    customer_email: session.customer_details.email,
    session_id: session.session_id,
    cart_amount: session.amount_total, // will show 0 if a coupon was applied
    total_discount: session.total_details.amount_discount,
    amount_subtotal: session.amount_subtotal, // specifies the type of purchase made ($9, $39, $59)
    stripe_order_id: session.id,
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
