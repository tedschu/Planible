import express from "express";
const router = express.Router();

import pkg from "@prisma/client";
const { PrismaClient } = pkg;

import verifyAdminToken from "../utilities/verifyAdminToken.mjs";
import crypto from "crypto";

const prisma = new PrismaClient();

router.get("/all-plans", verifyAdminToken, async (req, res) => {
  try {
    const getAllPlans = await prisma.plan.findMany({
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
        planShares: {
          select: {
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            first_name: true,
            email: true,
          },
        },
      },
    });

    console.log("Here is getAllPlans:", getAllPlans);

    const plansFormattedDates = getAllPlans.map((plan) => ({
      plan_type: plan.plan_type,
      plan_data: plan.plan_data,
      photos_first_destination: plan.photos_first_destination,
      photos_second_destination: plan.photos_second_destination,
      created_at: plan.created_at.toLocaleString(),
      id: plan.id,
      shared_with: plan.planShares.map((share) => share.email),
      user_id: plan.user.id,
      user_first_name: plan.user.first_name,
      user_email: plan.user.email,
    }));

    res.status(200).json({
      plansFormattedDates,
      total: getAllPlans.length,
    });
  } catch (error) {}
});

router.get("/plan-search-id/:plan_id", verifyAdminToken, async (req, res) => {
  try {
    const plan_id = Number(req.params.plan_id);

    const matchingPlan = await prisma.plan.findUnique({
      where: {
        id: plan_id,
      },
      select: {
        plan_type: true,
        plan_data: true,
        created_at: true,
        id: true,
        photos_first_destination: true,
        photos_second_destination: true,
        planShares: {
          select: {
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            first_name: true,
            email: true,
          },
        },
      },
    });

    if (!matchingPlan) {
      return res.status(400).json({ error: "Plan not found." });
    }

    console.log(matchingPlan);

    res.status(200).json([matchingPlan]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Gets plan(s) by user email
router.get(
  "/plan-search-email/:user_email",
  verifyAdminToken,
  async (req, res) => {
    try {
      const email = req.params.user_email;

      // Gets user id (id) from User table for lookup
      const users = await prisma.user.findMany({
        where: {
          email: {
            contains: email,
            mode: "insensitive",
          },
        },
        select: {
          id: true,
          email: true,
        },
      });

      if (!users)
        return res.status(400).json({ error: "No matching email found" });

      const userIds = users.map((user) => user.id);

      console.log(userIds);

      const matchingPlans = await prisma.plan.findMany({
        where: {
          user_id: {
            in: userIds.map((id) => Number(id)),
          },
        },
        orderBy: {
          created_at: "desc",
        },
        select: {
          plan_type: true,
          plan_data: true,
          created_at: true,
          id: true,
          photos_first_destination: true,
          photos_second_destination: true,
          planShares: {
            select: {
              email: true,
            },
          },
          user: {
            select: {
              id: true,
              first_name: true,
              email: true,
            },
          },
        },
      });

      if (!matchingPlans) {
        return res.status(400).json({ error: "Plan not found." });
      }

      const plansFormattedDates = matchingPlans.map((plan) => ({
        plan_type: plan.plan_type,
        plan_data: plan.plan_data,
        photos_first_destination: plan.photos_first_destination,
        photos_second_destination: plan.photos_second_destination,
        created_at: plan.created_at.toLocaleString(),
        id: plan.id,
        shared_with: plan.planShares.map((share) => share.email),
        user_id: plan.user.id,
        user_first_name: plan.user.first_name,
        user_email: plan.user.email,
      }));

      res.status(200).json({ plansFormattedDates });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Gets 15 most recent plans (default / loads on useEffect in component)
router.get("/most-recent-plans", verifyAdminToken, async (req, res) => {
  try {
    const getFifteenPlans = await prisma.plan.findMany({
      take: 15,
      orderBy: {
        created_at: "desc",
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
        user: {
          select: {
            id: true,
            first_name: true,
            email: true,
          },
        },
      },
    });

    console.log("Here is getAllPlans:", getFifteenPlans);

    const plansFormattedDates = getFifteenPlans.map((plan) => ({
      plan_type: plan.plan_type,
      plan_data: plan.plan_data,
      photos_first_destination: plan.photos_first_destination,
      photos_second_destination: plan.photos_second_destination,
      created_at: plan.created_at.toLocaleString(),
      id: plan.id,
      shared_with: plan.planShares.map((share) => share.email),
      user_id: plan.user.id,
      user_first_name: plan.user.first_name,
      user_email: plan.user.email,
      is_paid: plan.is_paid,
    }));

    res.status(200).json({
      plansFormattedDates,
    });
  } catch (error) {}
});

// PATCH update an "Unknown" or "Known" plan with destination object (e.g. first destination) based on revisions
router.patch("/update-destination", verifyAdminToken, async (req, res) => {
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

    const updatedPlan = await prisma.plan.update({
      where: {
        id: parseInt(plan_id),
      },
      data: {
        plan_data: updatedResultData,
      },
    });

    res.status(200).json(updatedPlan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH update an "Unknown" plan with second_destination object based on user revisions
router.patch(
  "/update-second-destination",
  verifyAdminToken,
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
        },
      });

      res.status(200).json(updatedPlan);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
