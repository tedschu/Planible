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

export default router;
