import express from "express";
const router = express.Router();
import jwt from "jsonwebtoken";
// import { PrismaClient } from "../generated/prisma/client.ts";
// import { PrismaClient } from "@prisma/client";
import verifyToken from "../utilities/verifyToken.mjs";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

// GET an invididual plan (already purchased)
// Accessed through "/me" page, by a plan creator or someone it's been shared with
router.get("/:plan_id", verifyToken, async (req, res) => {
  try {
    console.log("hitting plan route");
    console.log("req.user:", req.user);
    console.log("req.params.plan_id:", req.params.plan_id);

    const user_id = parseInt(req.user);
    const plan_id = parseInt(req.params.plan_id);

    console.log("Parsed user_id:", user_id);
    console.log("Parsed plan_id:", plan_id);

    if (isNaN(user_id) || isNaN(plan_id)) {
      console.log("Invalid user_id or plan_id");
      return res.status(400).json({ error: "Invalid user or plan ID" });
    }

    console.log("About to query database...");

    const plan = await prisma.plan.findFirst({
      where: {
        id: plan_id,
      },
      select: {
        plan_type: true,
        plan_data: true,
        photos_first_destination: true,
        photos_second_destination: true,
        is_paid: true,
        user_id: true,
        modified_first_destination_count: true,
        modified_second_destination_count: true,
        comparison_data_unknown: true,
        id: true,
        last_viewed: true,
      },
    });

    if (plan) {
      // Updates "last_viewed" field
      await prisma.plan.update({
        where: {
          id: plan_id,
        },
        data: {
          last_viewed: new Date(),
        },
      });

      // Passes "id" as "plan_id" to match state values
      plan.plan_id = plan.id;
      delete plan.id;
    }

    // console.log("Database query completed, plan found:", !!plan);

    res.status(200).send({ plan });
  } catch (error) {
    console.error("Error in plan route:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/last-view/:plan_id", verifyToken, async (req, res) => {
  try {
    const user_id = parseInt(req.user);
    const plan_id = parseInt(req.params.plan_id);

    if (isNaN(user_id) || isNaN(plan_id)) {
      console.log("Invalid user_id or plan_id");
      return res.status(400).json({ error: "Invalid user or plan ID" });
    }

    const viewDate = await prisma.plan.findFirst({
      where: {
        id: plan_id,
      },
      select: {
        last_viewed: true,
      },
    });

    res.status(200).send(viewDate);
  } catch (error) {
    console.error("Error in plan route:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET an invididual plan (shared via another user and made public)
// Accessed through URL sharing
router.get("/public/:plan_id", async (req, res) => {
  try {
    const plan_id = parseInt(req.params.plan_id);

    if (isNaN(plan_id)) {
      console.log("Invalid plan_id");
      return res.status(400).json({ error: "Invalid plan ID" });
    }

    console.log("About to query database...");

    const plan = await prisma.plan.findFirst({
      where: {
        id: plan_id,
      },
      select: {
        plan_type: true,
        plan_data: true,
        photos_first_destination: true,
        photos_second_destination: true,
        is_paid: true,
        user_id: true,
        modified_first_destination_count: true,
        modified_second_destination_count: true,
        comparison_data_unknown: true,
        id: true,
      },
    });

    // Passes "id" as "plan_id" to match state values
    if (plan) {
      plan.plan_id = plan.id;
      delete plan.id;
    }

    // console.log("Database query completed, plan found:", !!plan);

    res.status(200).send({ plan });
  } catch (error) {
    console.error("Error in plan route:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET an invididual plan FOR EXAMPLE PLANS / TESTIMONIAL (no middleware)
router.get("/:plan_id/example", async (req, res) => {
  try {
    console.log("hitting plan example route");
    console.log("req.params.plan_id:", req.params.plan_id);

    const plan_id = parseInt(req.params.plan_id);

    console.log("Parsed plan_id:", plan_id);

    if (isNaN(plan_id)) {
      console.log("Invalid plan_id");
      return res.status(400).json({ error: "Invalid plan ID" });
    }

    console.log("About to query database...");

    const plan = await prisma.plan.findFirst({
      where: {
        id: plan_id,
      },
      select: {
        plan_type: true,
        plan_data: true,
        photos_first_destination: true,
        photos_second_destination: true,
        user_id: true,
        modified_first_destination_count: true,
        modified_second_destination_count: true,
        comparison_data_unknown: true,
        is_paid: true,
      },
    });

    // console.log("Database query completed, plan found:", !!plan);

    res.status(200).send({ plan });
  } catch (error) {
    console.error("Error in plan route:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Updates (PUT) image for first destination in DB
router.put("/update-first-image", verifyToken, async (req, res) => {
  try {
    const { planId, imageUrl } = req.body;

    // Function needs to update the entire plan, not just the
    const updatedImage = await prisma.plan.update({
      where: {
        id: planId,
      },
      data: {
        photos_first_destination: { push: imageUrl },
      },
    });

    return res.json({ success: true, updatedImage });
  } catch (error) {
    console.error("Error saving first image to DB", error);
    return res.status(500).json({ error: error.message });
  }
});

// Updates (PUT) image for second destination in DB
router.put("/update-second-image", verifyToken, async (req, res) => {
  try {
    const { planId, imageUrl } = req.body;

    // Function needs to update the entire plan, not just the
    const updatedImage = await prisma.plan.update({
      where: {
        id: planId,
      },
      data: {
        photos_second_destination: { push: imageUrl },
      },
    });

    return res.json({ success: true, updatedImage });
  } catch (error) {
    console.error("Error saving first image to DB", error);
    return res.status(500).json({ error: error.message });
  }
});

// Posts photo (imageURL) to the DestinationImageCache table
router.post("/post-cached-image", verifyToken, async (req, res) => {
  try {
    const { destination_key, image_url, user_id, plan_id } = req.body;

    if (!destination_key || !image_url || !user_id || !plan_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newCachedImage = await prisma.destinationImageCache.create({
      data: {
        destination_key: destination_key,
        image_url: image_url,
        created_by_user_id: user_id,
        last_used_at: new Date(),
        used_in_plans_count: 1,
        used_in_plan_ids: [plan_id],
      },
    });

    return res
      .status(201)
      .json({ message: "ImageURL successfully added.", id: newCachedImage.id });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to cache image" });
  }
});

// Checks whether a cached image is available for a given destination
router.put("/check-cached-image", verifyToken, async (req, res) => {
  try {
    //Normalized destination ("city_state")
    const { destination, plan_id, photos_param } = req.body;

    if (!destination) {
      return res.status(400).json({ error: "Missing destination field" });
    }

    const findMatch = await prisma.destinationImageCache.findUnique({
      where: {
        destination_key: destination,
      },
      select: {
        image_url: true,
        id: true,
        used_in_plan_ids: true,
      },
    });

    // if findMatch is TRUE, it means there was a match
    // Also checking to ensure the plan_id wasn't already added in "used_in_plan_ids"
    if (findMatch && !findMatch.used_in_plan_ids.includes(plan_id)) {
      // Adds plan_id to the image row, and increments used_in_plans_count
      await prisma.destinationImageCache.update({
        where: {
          id: findMatch.id,
        },
        data: {
          used_in_plan_ids: { push: plan_id },
          used_in_plans_count: {
            increment: 1,
          },
        },
      });

      await prisma.plan.update({
        where: {
          id: plan_id,
        },
        data: {
          [photos_param]: { push: findMatch.image_url },
        },
      });

      return res.json(true);
    } else return res.json(false);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to cache image" });
  }
});

// Returns an image URL (first_destination)
router.get("/return-plan-image-url/:plan_id", verifyToken, async (req, res) => {
  try {
    const plan_id = parseInt(req.params.plan_id);

    console.log("This is plan_id:", plan_id);

    if (!plan_id) {
      return res.status(400).json({ error: "Missing plan_id" });
    }

    const imageURL = await prisma.plan.findUnique({
      where: {
        id: plan_id,
      },
      select: {
        photos_first_destination: true,
      },
    });

    console.log("This is imageURL: ", imageURL);

    return res.json({ imageURL: imageURL.photos_first_destination[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to cache image" });
  }
});

// Updates "comparison_data_unknown" column with json object comparison data for Unknown path plans
router.patch("/add-comparison-data", verifyToken, async (req, res) => {
  try {
    const { comparisonData, planId } = req.body;
    console.log(
      "Here is comparisonData and planID in add-comparison-data:",
      comparisonData,
      planId
    );

    if (!comparisonData || !planId) {
      return res.status(400).json({
        error: "Missing required data fields in plans / add-comparison-data",
      });
    }

    const updatedPlan = await prisma.plan.update({
      where: {
        id: planId,
      },
      data: {
        comparison_data_unknown: comparisonData,
      },
    });

    return res.status(200).json({
      message: "Comparison data added to DB",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Failed to add comparison data to DB" });
  }
});

router.get(
  "/get-public-share-status/:plan_id",

  async (req, res) => {
    try {
      const plan_id = parseInt(req.params.plan_id);

      const getShareStatus = await prisma.plan.findUnique({
        where: {
          id: plan_id,
        },
        select: {
          shared_publicly: true,
        },
      });

      res.status(200).send(getShareStatus);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

router.patch("/update-public-share-status", verifyToken, async (req, res) => {
  try {
    const { plan_id, status } = req.body;

    const updateShareStatus = await prisma.plan.update({
      where: {
        id: parseInt(plan_id),
      },
      data: {
        shared_publicly: status,
      },
    });

    res.status(200).send(updateShareStatus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Check "destination" for match in cache table
// If match, (1) add to planId array, (2) add imgURL to new plan's image object in Plan table. RETURN TRUE
// If no match, RETURN FALSE
// This then dictates whether getFirstImage is called

export default router;
