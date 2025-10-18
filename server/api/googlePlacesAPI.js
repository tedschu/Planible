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
    const { destination, planId } = req.body;
    console.log("Here is destination: ", destination);
    console.log("here is planId: ", planId);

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
      const photos = result.places[0]?.photos || [];
      const photoCount = Math.min(4, photos.length);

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

    // call updateDB here
    const updatedRestaurants = await updatePlanTable(
      restaurantURLs,
      planId,
      "restaurants"
    );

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
      const photos = result.places[0]?.photos || [];
      const photoCount = Math.min(4, photos.length);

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

    // call updateDB here
    const updatedAccommodations = await updatePlanTable(
      accommodationURLs,
      planId,
      "places_to_stay"
    );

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
      const photos = result.places[0]?.photos || [];
      const photoCount = Math.min(4, photos.length);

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

    // call updateDB here
    const updatedActivities = await updatePlanTable(
      activitiesURLs,
      planId,
      "things_to_do"
    );

    return res.json({ success: true });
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

// TODO: UPDATE DB TABLE WITH ENTITY URLS
const updatePlanTable = async (entityURLs, planId, entityType) => {
  console.log("Adding to database...:", entityURLs, planId);
  console.log(
    "Here is entityType (shuld be 'restaurants,' places_to_stay, etc.: ",
    entityType
  );

  const currentPlan = await prisma.plan.findUnique({
    where: {
      id: planId,
    },
  });

  const updatedPlanData = {
    ...currentPlan.plan_data,
    destination: {
      ...currentPlan.plan_data.destination,
      [entityType]: currentPlan.plan_data.destination[entityType].map(
        (entity, index) => ({
          ...entity,
          images: entityURLs[index] || [],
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
