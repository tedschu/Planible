import { GoogleGenAI, Type } from "@google/genai";
import express, { response } from "express";
const router = express.Router();
import pkg from "@prisma/client";

const { PrismaClient } = pkg;

const prisma = new PrismaClient();

import "dotenv/config"; // Use this if you are using a .env file

const apiKey = process.env.GOOGLE_PLACES_API_KEY;

// Takes in "destination" object, which includes places_to_stay, things_to_do, and restaurants arrays of objects
// For each of these arrays, you want to loop through and make calls to (1) text search to retrieve name, and (2) Places to retrive image
// Once the image URLs have been returned, add to the respective object in the "destination" object in DB table
// When all loops have completed, return "true" (and all of the URLs?)

router.post("/get-thumbnail-images", async (req, res) => {
  try {
    const { destination, planId, destination_type } = req.body;
    console.log(
      "Here is destination: ",
      destination,
      "...and type: ",
      destination_type
    );
    console.log("here is planId: ", planId);

    // REMOVE THIS: USING TO SKIP IMAGE GENERATION DURING TESTING *****
    // return null;

    // Stores the final image URLs for each object (to be added to DB table)
    const restaurantURLs = [];
    const accommodationURLs = [];
    const activitiesURLs = [];

    // ****** RESTAURANTS
    // Go through each restaurant entity in the array
    // for (let element of destination.restaurants) {
    for (let i = 0; i < destination.restaurants.length; i++) {
      // Get a Place entity for each restaurant (taking first (0) index)
      const result = await textSearch(
        destination.restaurants[i].restaurant_name +
          destination.restaurants[i].location
      );

      // Array to store the first 4 photo names
      const photoNames = [];

      // Checks to ensure that (1) there are any photo names to push, and then if there are < 4, uses that number
      const photos = result.places?.[0]?.photos || [];
      const photoCount = Math.min(2, photos.length);

      // Each entity returns a "photos" array with names for the photos (not the actual URLs).
      // We want to loop through the array and store the first 4 names into the photoNames array
      for (let i = 0; i < photoCount; i++) {
        photoNames.push(photos[i].name);
      }

      // This contains the 4 image URLs for a given entity (e.g. restaurant)
      const entityURLs = [];

      // Loop through photoNames for a given entity, returning a URL pushed into entityURLs
      for (let entity of photoNames) {
        const imageResult = await placeImageURL(entity);
        entityURLs.push(imageResult);
      }

      restaurantURLs.push(entityURLs);
    }

    // ****** ACCOMMODATIONS
    // Go through each hotel entity in the array
    for (let i = 0; i < destination.places_to_stay.length; i++) {
      // Get a Place entity for each place (taking first (0) index)
      const result = await textSearch(
        destination.places_to_stay[i].name +
          destination.places_to_stay[i].location
      );

      // Array to store the first 4 photo names
      const photoNames = [];

      // Checks to ensure that (1) there are any photo names to push, and then if there are < 4, uses that number
      const photos = result.places?.[0]?.photos || [];
      const photoCount = Math.min(2, photos.length);

      // Each entity returns a "photos" array with names for the photos (not the actual URLs).
      // We want to loop through the array and store the first 4 names into the photoNames array
      for (let i = 0; i < photoCount; i++) {
        photoNames.push(photos[i].name);
      }

      // This contains the 4 image URLs for a given entity (e.g. restaurant)
      const entityURLs = [];

      // Loop through photoNames for a given entity, returning a URL pushed into entityURLs
      for (let entity of photoNames) {
        const imageResult = await placeImageURL(entity);
        entityURLs.push(imageResult);
      }

      accommodationURLs.push(entityURLs);
    }

    // ****** ACTIVITIES
    // Go through each things to do entity in the array
    for (let i = 0; i < destination.things_to_do.length; i++) {
      // Get a Place entity for each place (taking first (0) index)
      const result = await textSearch(
        destination.things_to_do[i].destination_name +
          destination.things_to_do[i].location
      );

      // Array to store the first 4 photo names
      const photoNames = [];

      // Checks to ensure that (1) there are any photo names to push, and then if there are < 4, uses that number
      const photos = result.places?.[0]?.photos || [];
      const photoCount = Math.min(2, photos.length);

      // Each entity returns a "photos" array with names for the photos (not the actual URLs).
      // We want to loop through the array and store the first 4 names into the photoNames array
      for (let i = 0; i < photoCount; i++) {
        photoNames.push(photos[i].name);
      }

      // This contains the 4 image URLs for a given entity (e.g. restaurant)
      const entityURLs = [];

      // Loop through photoNames for a given entity, returning a URL pushed into entityURLs
      for (let entity of photoNames) {
        const imageResult = await placeImageURL(entity);
        entityURLs.push(imageResult);
      }

      activitiesURLs.push(entityURLs);
    }

    // Push three entity arrays into DB, returning updated Plan object to update state on frontend
    const updatedPlan = await updatePlanTable(
      {
        restaurants: restaurantURLs,
        places_to_stay: accommodationURLs,
        things_to_do: activitiesURLs,
      },
      planId,
      destination_type
    );

    // Passes "id" as "plan_id" to match state values
    if (updatedPlan) {
      updatedPlan.plan_id = updatedPlan.id;
      delete updatedPlan.id;
    }

    return res.json({ success: true, plan: updatedPlan });
  } catch (error) {
    console.error("Error fetching thumbnails: ", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch thumbnails",
    });
  }
});

const textSearch = async (textQuery) => {
  try {
    //Calls to text search Places API endpoint to get place name
    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchText",
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "places.photos",
        },
        body: JSON.stringify({
          textQuery: textQuery,
          pageSize: 1,
        }),
      }
    );

    const placeName = await response.json();

    return placeName;
  } catch (error) {}
};

const placeImageURL = async (placeName) => {
  try {
    //Calls to text search Places API endpoint to get place name
    const response = await fetch(
      `https://places.googleapis.com/v1/${placeName}/media?key=${apiKey}&maxWidthPx=1200&skipHttpRedirect=true`,
      {
        method: "GET",
        headers: {
          "Content-type": "application/json",
        },
      }
    );

    if (!response.ok) throw new Error(`HTTP error status: ${response.status}`);

    const data = await response.json();

    // Returns just the URL
    return data.photoUri;
  } catch (error) {
    console.error(error);
    return null;
  }
};

// For updating the first "destination" object
const updatePlanTable = async (allURLs, planId, destination_type) => {
  console.log("Adding to database...:", allURLs, planId);

  const currentPlan = await prisma.plan.findUnique({
    where: {
      id: planId,
    },
  });

  const updatedPlanData = {
    ...currentPlan.plan_data,
    [destination_type]: {
      ...currentPlan.plan_data[destination_type],
      restaurants: currentPlan.plan_data[destination_type].restaurants.map(
        (entity, index) => ({
          ...entity,
          images: allURLs.restaurants[index] || [],
        })
      ),
      places_to_stay: currentPlan.plan_data[
        destination_type
      ].places_to_stay.map((entity, index) => ({
        ...entity,
        images: allURLs.places_to_stay[index] || [],
      })),
      things_to_do: currentPlan.plan_data[destination_type].things_to_do.map(
        (entity, index) => ({
          ...entity,
          images: allURLs.things_to_do[index] || [],
        })
      ),
    },
  };

  const updatedPlan = await prisma.plan.update({
    where: {
      id: planId,
    },
    data: {
      plan_data: updatedPlanData,
    },
  });

  console.log("Here is updatedPlan: ", updatedPlan);

  return updatedPlan;
};

export default router;
