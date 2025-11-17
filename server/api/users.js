import express, { response } from "express";
const router = express.Router();
import jwt from "jsonwebtoken";

// import { PrismaClient } from "../generated/prisma/client.ts";
// import { PrismaClient } from "@prisma/client";
import verifyToken from "../utilities/verifyToken.mjs";
import { verify } from "crypto";
import pkg from "@prisma/client";
import { create } from "domain";
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

// PLAN CREATION ROUTES

// POST a new plan (Plan) and responses / questions (UserResponse) when the Gemini API returns data
router.post("/plan", verifyToken, async (req, res) => {
  try {
    const plan_data = req.body.plan_data;
    const plan_type = req.body.plan_type;
    const form_data = req.body.form_data;
    const user_id = parseInt(req.user);

    // Step 1: check if the user has plans purchased (User > plans_remainaining_current).
    // If there are purchased plans avaialble, set "is_paid" to TRUE

    const user = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
      select: {
        plans_remaining_current: true,
      },
    });

    const isPaidUser = user?.plans_remaining_current > 0;

    // create a new plan row
    const newPlan = await prisma.plan.create({
      data: {
        user_id: user_id,
        plan_type: plan_type,
        status: "DRAFT",
        plan_data: plan_data,
        is_paid: isPaidUser,
      },
    });

    const newUserResponse = await prisma.userResponse.create({
      data: {
        plan_id: newPlan.id,
        user_question_response_data: form_data,
      },
    });

    res.json({
      success: true,
      plan: newPlan,
      form_data: newUserResponse,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH add a second_destination object to an "Unknown" plan (on plan creation)
router.patch("/plan-add-second-destination", verifyToken, async (req, res) => {
  try {
    const { second_destination, plan_id } = req.body;

    const existingPlan = await prisma.plan.findUnique({
      where: {
        id: parseInt(plan_id),
      },
    });

    if (!existingPlan)
      return res.status(400).json({ error: "Plan not found." });

    const updatedResultData = {
      ...existingPlan.plan_data,
      second_destination: second_destination,
    };

    // update the plan to include second_destination data
    const updatedPlan = await prisma.plan.update({
      where: {
        id: parseInt(plan_id),
      },
      data: {
        plan_data: updatedResultData,
      },
      include: {
        userResponse: true,
      },
    });

    res.json(updatedPlan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PLAN REVISION ROUTES

// PATCH update an "Unknown" or "Known" plan with destination object (e.g. first destination) based on revisions
router.patch("/plan-update-destination", verifyToken, async (req, res) => {
  try {
    const { destination, plan_id } = req.body;

    const existingPlan = await prisma.plan.findUnique({
      where: {
        id: parseInt(plan_id),
      },
    });

    if (!existingPlan)
      return res.status(400).json({ error: "Plan not found." });

    const updatedResultData = {
      ...existingPlan.plan_data,
      destination: destination,
    };

    // update the plan to include second_destination data
    const updatedPlan = await prisma.plan.update({
      where: {
        id: parseInt(plan_id),
      },
      data: {
        plan_data: updatedResultData,
        modified_first_destination_count: {
          increment: 1,
        },
      },
    });

    res.json(updatedPlan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH update an "Unknown" plan with second_destination object based on user revisions
router.patch(
  "/plan-update-second-destination",
  verifyToken,
  async (req, res) => {
    try {
      const { second_destination, plan_id } = req.body;

      const existingPlan = await prisma.plan.findUnique({
        where: {
          id: parseInt(plan_id),
        },
      });

      if (!existingPlan)
        return res.status(400).json({ error: "Plan not found." });

      const updatedResultData = {
        ...existingPlan.plan_data,
        second_destination: second_destination,
      };

      // update the plan to include second_destination data
      const updatedPlan = await prisma.plan.update({
        where: {
          id: parseInt(plan_id),
        },
        data: {
          plan_data: updatedResultData,
          modified_second_destination_count: {
            increment: 1,
          },
        },
      });

      res.json(updatedPlan);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// GET to pull all trips for a given user (rendered on the "Me" page)
router.get("/my-plans", verifyToken, async (req, res) => {
  try {
    const allPlans = await prisma.plan.findMany({
      where: {
        user_id: parseInt(req.user),
      },
      orderBy: {
        id: "desc",
      },
      select: {
        plan_type: true,
        plan_data: true,
        created_at: true,
        id: true,
        photos_first_destination: true,
        photos_second_destination: true,
        is_paid: true,
        planShares: {
          select: {
            email: true,
          },
        },
      },
    });

    // console.log("Here is allPlans from 'me' route: ", allPlans);

    const plansFormattedDates = allPlans.map((plan) => ({
      plan_type: plan.plan_type,
      plan_data: plan.plan_data,
      photos_first_destination: plan.photos_first_destination,
      photos_second_destination: plan.photos_second_destination,
      is_paid: plan.is_paid,
      created_at: plan.created_at.toLocaleString(),
      id: plan.id,
      shared_with: plan.planShares.map((share) => share.email),
    }));

    res.status(200).send({
      plansFormattedDates,
    });
    // console.log(allPlans);
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// GET to pull all users shared on a given trip, by the trip owner (rendered on the "Me" page)
router.get("/plan-shared-users/:plan_id", verifyToken, async (req, res) => {
  try {
    // Finds all users that a given plan has been shared with

    const plan_id = parseInt(req.params.plan_id);

    const getSharedUsers = await prisma.planShares.findMany({
      where: {
        plan_id: plan_id,
      },
      select: {
        email: true,
      },
    });

    res.status(200).send(getSharedUsers.map((user) => user.email));
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// GET for name and email to update userInfo state on Home page
router.get("/me", verifyToken, async (req, res) => {
  try {
    const userData = await prisma.user.findFirst({
      where: {
        id: parseInt(req.user),
      },
      select: {
        first_name: true,
        email: true,
        id: true,
        plans_purchased_total: true,
        plans_remaining_current: true,
        purchaser_type: true,
        subscription_expires_at: true,
        free_plans_generated: true,
      },
    });

    res.status(200).send({
      firstName: userData.first_name,
      email: userData.email,
      id: userData.id,
      plansPurchasedTotal: userData.plans_purchased_total,
      plansRemainingCurrent: userData.plans_remaining_current,
      purchaserType: userData.purchaser_type,
      subscriptionExpiresAt: userData.subscription_expires_at,
      freePlansGenerated: userData.free_plans_generated,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// GET to pull all trips shared with a given user (rendered on the "Me" page)
router.get("/plans-shared-with-me", verifyToken, async (req, res) => {
  try {
    // Finds all shared plans for a user by email in planShares table
    // Includes relational fields from Plan and User tables to grab plan data, and who shared the plan
    const allPlanShares = await prisma.planShares.findMany({
      where: {
        email: req.email.toLowerCase(),
      },
      orderBy: {
        id: "desc",
      },
      include: {
        plan: {
          select: {
            plan_type: true,
            plan_data: true,
            photos_first_destination: true,
            photos_second_destination: true,
            is_paid: true,
            created_at: true,
            id: true,
          },
        },
        user: {
          select: {
            email: true,
            first_name: true,
          },
        },
      },
    });

    console.log("here is allPlanShares:", allPlanShares);

    const plansFormattedDates = allPlanShares.map((plan) => ({
      plan_type: plan.plan.plan_type,
      plan_data: plan.plan.plan_data,
      photos_first_destination: plan.plan.photos_first_destination,
      photos_second_destination: plan.plan.photos_second_destination,
      created_at: plan.plan.created_at.toLocaleString(),
      is_paid: plan.plan.is_paid,
      id: plan.plan.id,
      invited_by_name: plan.user.first_name,
      invited_by_email: plan.user.email,
    }));

    res.status(200).send({
      plansFormattedDates,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// Create a post route to add shared users to a plan
router.post("/share-plan-users", verifyToken, async (req, res) => {
  try {
    const user_id = req.user;
    const plan_id = req.body.plan_id;
    const emails = req.body.emails;

    await prisma.planShares.createMany({
      data: emails.map((email) => ({
        plan_id: plan_id,
        email: email.toLowerCase(),
        invited_by_user_id: user_id,
      })),
      skipDuplicates: true,
    });

    res.status(200).send({
      message: "Plan shared successfully",
      shared_with: emails.length,
      plan_id: plan_id,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

router.delete("/remove-shared-user", verifyToken, async (req, res) => {
  try {
    const { email, plan_id } = req.body;

    console.log(email, plan_id);

    await prisma.planShares.deleteMany({
      where: {
        plan_id: plan_id,
        email: email.toLowerCase(),
      },
    });

    res.status(200).send({
      email,
      plan_id,
    });
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// gets all plans (planIds) that a user has access to (created and shared)
// Verifies that the user can see a plan in PlanDetail component
router.get("/my-accessible-plans", verifyToken, async (req, res) => {
  try {
    // Gets all plan_ids from plans that the user created
    const userCreatedPlanIds = await prisma.plan.findMany({
      where: {
        user_id: req.user,
      },
      select: {
        id: true,
      },
    });

    // Gets all plan_ids from plans that were shared with the user
    const sharedPlanIds = await prisma.planShares.findMany({
      where: {
        email: req.email.toLowerCase(),
      },
      select: {
        plan_id: true,
      },
    });

    // Combines created and shared ids in a new array, listing out all ids
    const allIds = [
      ...userCreatedPlanIds.map((plan) => plan.id),
      ...sharedPlanIds.map((share) => share.plan_id),
    ];

    res.json(allIds);
  } catch (error) {
    console.log(error);
    res.sendStatus(500);
  }
});

// GETs all user data for /account page
router.get("/my-user-stats", verifyToken, async (req, res) => {
  try {
    // First get date joined
    // Then sum number of plans (ex. 3)

    const dateJoined = await prisma.user.findUnique({
      where: {
        id: req.user,
      },
      select: {
        created_at: true,
      },
    });

    const formattedDate = new Date(dateJoined.created_at).toLocaleDateString(
      "en-US"
    );

    const numberOfPlans = await prisma.plan.count({
      where: {
        user_id: req.user,
      },
    });

    console.log(numberOfPlans);

    res.json({ formattedDate, numberOfPlans });
  } catch (error) {
    console.error(error);
  }
});

// Deletes a user account (from Account page)
router.post("/delete-user-account", verifyToken, async (req, res) => {
  try {
    const user_id = req.user;

    // Verifies that the user exists
    const user = await prisma.user.findUnique({
      where: { id: user_id },
    });

    if (!user) return res.status(400).json({ error: "User not found." });

    // Use transaction to ensure all-or-nothing deletion
    await prisma.$transaction(async (tx) => {
      // Get plan IDs first
      const userPlanIds = await tx.plan.findMany({
        where: { user_id: user_id },
        select: { id: true },
      });

      if (userPlanIds.length > 0) {
        const planIds = userPlanIds.map((plan) => plan.id);

        // Delete userResponses
        await tx.userResponse.deleteMany({
          where: { plan_id: { in: planIds } },
        });
      }

      // Delete planShares
      await tx.planShares.deleteMany({
        where: { invited_by_user_id: user_id },
      });

      // Delete plans
      await tx.plan.deleteMany({
        where: { user_id: user_id },
      });

      // Delete user
      await tx.user.delete({
        where: { id: user_id },
      });
    });

    res.status(200).json({ message: "User deleted." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete account" });
  }
});

// PATCH: After a purchase, updates:
// User table to increment running totals for tracking a user's access (e.g. plans_remaining_current)
// Order table to store the order data (e.g. stripe_order_id)
router.patch("/update-purchase-data", verifyToken, async (req, res) => {
  try {
    const user_id = req.user;
    const {
      plans_purchased_in_order,
      package_purchased,
      stripe_order_id,
      amount_paid,
      discount_amount,
    } = req.body;

    console.log("Sending to backend: ", {
      user_id,
      plans_purchased_in_order,
      package_purchased,
      stripe_order_id,
      amount_paid,
      discount_amount,
    });

    // Checking for required fields
    if (
      !plans_purchased_in_order ||
      !package_purchased ||
      !stripe_order_id ||
      amount_paid === null ||
      amount_paid === undefined ||
      discount_amount === null ||
      discount_amount === undefined
    ) {
      return res.status(400).json({ error: "MIssing required fields." });
    }

    if (plans_purchased_in_order <= 0)
      return res
        .status(400)
        .json({ error: "plans_purchased needs to be at least 1." });

    console.log("Still here, looking at existingPurchase...");
    // Verifying that order hasn't already been processed / avoiding double-counting
    const existingPurchase = await prisma.order.findUnique({
      where: {
        stripe_order_id,
      },
    });

    if (existingPurchase) {
      return res.status(400).json({
        error: "This stripe_order_id (order) has already been processed.",
      });
    }

    const totalExistingOrders = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
      select: {
        plans_purchased_total: true,
      },
    });

    console.log(
      "This is plans_purchased_total before update: ",
      totalExistingOrders
    );

    // Creating variable to store date one year from today (end of subscription)
    const today = new Date();
    const oneYearFromNow = new Date(today);
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    console.log("Still here, about to update the tables...");
    // Use a prisma transaction to update both tables AND ensure that they BOTH update (or no updates at all)
    const [purchase, updatedUser] = await prisma.$transaction([
      prisma.order.create({
        data: {
          stripe_order_id,
          amount_paid,
          plans_purchased_in_order,
          package_type: package_purchased,
          user_id,
          discount_amount,
        },
      }),
      prisma.user.update({
        where: {
          id: user_id,
        },
        data: {
          plans_purchased_total: { increment: plans_purchased_in_order },
          plans_remaining_current: { increment: plans_purchased_in_order },
          purchaser_type: package_purchased,
          subscription_expires_at: oneYearFromNow,
        },
      }),
    ]);

    const mostRecentPlan = await prisma.plan.findFirst({
      where: {
        user_id: user_id,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    if (totalExistingOrders.plans_purchased_total === 0) {
      await prisma.plan.update({
        where: {
          id: mostRecentPlan.id,
        },
        data: {
          is_paid: true,
        },
      });
    }

    console.log("Here is purchase and updatedUser: ", purchase, updatedUser);

    res.json({
      success: true,
      updatedUser,
      purchase,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Failed to update User table with purchase data" });
  }
});

// When a user successfully creates a plan, this route will update the number of plan "credits" they have remaining
// If this is a first-time user, the function will increment free_plans_generated (to 1)
// If this is a return user / user with purchased plan credits, the function will decrement their plans_remaining_current by 1
router.patch("/update-plan-count", verifyToken, async (req, res) => {
  try {
    const user_id = req.user;
    const { plan_id } = req.body;

    // IF a user's free_plans === 0, set to 1
    // IF a user's free_plans > 0, decrement plans_remaining_current

    // Finds the count of free plans and plans purchased (remaining) for the user
    const planCount = await prisma.user.findUnique({
      where: {
        id: user_id,
      },
      select: {
        free_plans_generated: true,
        plans_remaining_current: true,
      },
    });

    // Validate plan_id
    if (!plan_id) {
      return res.status(400).json({ error: "plan_id is required" });
    }

    if (!planCount) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    console.log("Here is planCount: ", planCount);

    // If the user has no free plans used, increment and return:
    if (planCount.free_plans_generated === 0) {
      const incrementFreePlan = await prisma.user.update({
        where: {
          id: user_id,
        },
        data: {
          free_plans_generated: { increment: 1 },
        },
      });

      console.log("Here is incrementFreePlan: ", incrementFreePlan);

      return res.status(200).json({
        success: true,
        message: "Incremented freePlan count",
        data: incrementFreePlan,
      });
      // If the user has no free plans but has purchased plans, decrement those and return
      // Also if the user is using a paid plan credit, set the plan to is_paid = true
    } else if (planCount.plans_remaining_current > 0) {
      const setPlanToPaid = await prisma.plan.update({
        where: {
          id: plan_id,
        },
        data: {
          is_paid: true,
        },
      });

      const decrementPlanCount = await prisma.user.update({
        where: {
          id: user_id,
        },
        data: {
          plans_remaining_current: { decrement: 1 },
        },
      });

      console.log("Here is decrementPlan: ", decrementPlanCount);
      console.log("Here is setPlantoPaid: ", setPlanToPaid);

      return res.status(200).json({
        success: true,
        message: "Decremented plansRemaining count and updated plan to paid",
        data: decrementPlanCount,
        planData: setPlanToPaid,
      });
      // If the user (somehow) has arrived with no free plans and no paid credits, set error and return:
    } else {
      return res.status(403).json({
        success: false,
        message: "No free or paid plans were available!",
      });
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Failed to update User table with updated plan counts" });
  }
});

router.get("/account-purchase-history", verifyToken, async (req, res) => {
  try {
    const user_id = req.user;
    // const { user_id } = req.body;

    console.log(typeof user_id);

    const planPurchases = await prisma.order.findMany({
      where: {
        user_id: user_id,
      },
      select: {
        amount_paid: true,
        plans_purchased_in_order: true,
        created_at: true,
        discount_amount: true,
      },
    });

    res.json(planPurchases);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get user account history" });
  }
});

router.post("/store-temp-response-data", async (req, res) => {
  try {
    const { email, redirectParam, responseData } = req.body;

    // Validate data
    if (!email || !redirectParam || !responseData) {
      return res
        .status(400)
        .json({ error: "Missing required data for store-temp-response" });
    }

    await prisma.tempResponseData.create({
      data: {
        email: email,
        redirectParam: redirectParam,
        user_question_response_data: responseData,
      },
    });

    res.status(200).json({
      message: "Data stored to temp table",
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to add temp user response data to DB" });
  }
});

router.get("/get-temp-response-data/:email", async (req, res) => {
  try {
    const { email } = req.params;
    console.log("this is email: ", email);

    if (!email) {
      res.status(400).json({ error: "Missing email." });
    }

    const tempData = await prisma.tempResponseData.findUnique({
      where: {
        email: email,
      },
      select: {
        redirectParam: true,
        user_question_response_data: true,
        created_at: true,
      },
    });

    if (!tempData) {
      return res
        .status(204)
        .json({ error: "No temp data found for this user." });
    }

    const now = new Date();
    const createdAt = new Date(tempData.created_at);
    const thirtyMinsInMilliseconds = 30 * 60 * 1000;
    const timeDifference = now - createdAt;

    if (timeDifference > thirtyMinsInMilliseconds) {
      // If the time has expired (more than 30 mins), delete the record
      await prisma.tempResponseData.delete({
        where: { email: email },
      });
      return res.status(410).json({ error: "Temp data has expired" });
    }

    // Similarly, if the time hasn't expired, we still want to clear out the record
    if (timeDifference <= thirtyMinsInMilliseconds) {
      await prisma.tempResponseData.delete({
        where: { email: email },
      });
    }

    res.status(200).json({
      success: true,
      data: {
        redirectParam: tempData.redirectParam,
        user_question_response_data: tempData.user_question_response_data,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch temp data." });
  }
});

export default router;
