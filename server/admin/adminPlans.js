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
