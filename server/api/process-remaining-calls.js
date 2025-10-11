// import { text } from "body-parser";
import express from "express";
const router = express.Router();

router.post("/", async (req, res) => {
  const {
    planId,
    userId,
    tripData,
    firstDestination,
    firstName,
    firstDestinationOverview,
  } = req.body;

  // // Call for the first destination's image
  // const getFirstImage = async () => {
  //   try {
  //     // Generate image via OpenAI
  //     const response = await fetch(`${process.env.BASE_URL}/api/gptAPI/image`, {
  //       method: "POST",
  //       headers: {
  //         "Content-type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         location: firstDestination,
  //         overview: firstDestinationOverview,
  //         userId: userId,
  //         planId: planId,
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error(`Image generation failed: ${response.status}`);
  //     }

  //     const imgData = await response.json();

  //     if (imgData.success && imgData.imageUrl) {
  //       // Update database with first image
  //       const postImage = await fetch(
  //         `${process.env.BASE_URL}/api/plans/update-first-image`,
  //         {
  //           method: "PUT",
  //           headers: {
  //             "Content-type": "application/json",
  //             Cookie: req.get("Cookie"),
  //           },
  //           body: JSON.stringify({
  //             planId: planId,
  //             imageUrl: imgData.imageUrl,
  //           }),
  //         }
  //       );

  //       if (!postImage.ok) {
  //         throw new Error(`Failed to update image: ${postImage.status}`);
  //       }

  //       // Cache the image
  //       const trimmedDestination = normalizeDestination(firstDestination);

  //       const postImageToCache = await fetch(
  //         `${process.env.BASE_URL}/api/plans/post-cached-image`,
  //         {
  //           method: "POST",
  //           headers: {
  //             "Content-type": "application/json",
  //             Cookie: req.get("Cookie"),
  //           },
  //           body: JSON.stringify({
  //             destination_key: trimmedDestination,
  //             image_url: imgData.imageUrl,
  //             user_id: userId,
  //             plan_id: planId,
  //           }),
  //         }
  //       );

  //       if (!postImageToCache.ok) {
  //         throw new Error(`Failed to cache image: ${postImageToCache.status}`);
  //       }

  //       const cacheResult = await postImageToCache.json();
  //       console.log("Image cached successfully:", cacheResult);
  //     }
  //   } catch (error) {
  //     console.error("Error getting first image:", error);
  //     // Don't throw - let background process fail gracefully
  //   }
  // };

  // Call for the second destination results
  const getSecondTripResults = async (retryCount = 0) => {
    const maxRetries = 3;

    try {
      const secondDestinationResponse = await fetch(
        // `${process.env.BASE_URL}/api/anthropicAPI/recommendation-unknown-second`,
        `${process.env.BASE_URL}/api/geminiAPI/recommendation-unknown-second-gemini`,

        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            ...tripData,
            firstName: firstName,
            firstDestination: firstDestination,
          }),
        }
      );

      if (!secondDestinationResponse.ok) {
        const textResponse = await secondDestinationResponse.text();
        console.error("Gemini API error response:", textResponse);
        console.log("Here is textResponse: ", textResponse);

        // Handle retry for overloaded API
        if (
          secondDestinationResponse.status === 529 ||
          secondDestinationResponse.status === 500 ||
          secondDestinationResponse.status === 503
        ) {
          console.log("Error: Gemini API is overloaded");

          // Implement retry logic properly
          if (retryCount < maxRetries) {
            console.log(`Retrying... attempt ${retryCount}/3`);

            // Wait 5 seconds then retry
            await new Promise((resolve) => setTimeout(resolve, 6000));
            return await getSecondTripResults(retryCount + 1); // Recursive retry, incrementing retryCount
          }
        }

        throw new Error(
          `Gemini API error: ${secondDestinationResponse.status} - ${textResponse}`
        );
      }

      const textData = await secondDestinationResponse.json();
      console.log("Here is textData from Gemini call: ", textData);

      // postPlanResults contains first/second destination, userResponse objects (passes to plan comparison function)
      const postPlanResults = await postPlan(textData, req, planId);
      console.log(
        "(IMPORTANT) This is postPlanResults, to pass to the comparison function: ",
        postPlanResults
      );

      // Checks whether there is a cached image for the given destination
      // IF a cached image is found, checkForCachedImage route updates DB Plan table with the URL
      const hasCachedImage = await checkForCachedImage(
        planId,
        textData.location,
        "photos_second_destination"
      );

      // Only call getFirstImage (OpenAI API call) IF there is no cached image matching destination
      if (!hasCachedImage) {
        // ====== START OF GEN IMAGES PATH
        console.log("No cached image found. Calling for second image...");
        const images = await fetch(
          `${process.env.BASE_URL}/api/gptAPI/image_second`,
          {
            method: "POST",
            headers: {
              "Content-type": "application/json",
            },
            body: JSON.stringify({
              location: textData.location,
              overview: textData.overview,
              userId: userId,
              planId: planId,
            }),
          }
        );

        if (!images.ok) {
          throw new Error(`Image generation failed: ${images.status}`);
        }

        const imgData = await images.json();
        console.log("Here is imgData for second image:", imgData);

        if (imgData.success && imgData.imageUrl) {
          const postImage = await fetch(
            `${process.env.BASE_URL}/api/plans/update-second-image`,
            {
              method: "PUT",
              headers: {
                "Content-type": "application/json",
                Cookie: req.get("Cookie"),
              },
              body: JSON.stringify({
                planId: planId,
                imageUrl: imgData.imageUrl,
              }),
            }
          );

          if (!postImage.ok) {
            throw new Error(
              `Failed to update image in DB: ${postImage.status}`
            );
          }

          const postImageData = await postImage.json();
          console.log(
            "Here is the data for image 2 from the put route:",
            postImageData
          );

          const trimmedDestination = normalizeDestination(textData.location);

          const postImageToCache = await fetch(
            `${process.env.BASE_URL}/api/plans/post-cached-image`,
            {
              method: "POST",
              headers: {
                "Content-type": "application/json",
                Cookie: req.get("Cookie"),
              },
              body: JSON.stringify({
                destination_key: trimmedDestination,
                image_url: imgData.imageUrl,
                user_id: userId,
                plan_id: planId,
              }),
            }
          );

          if (!postImageToCache.ok) {
            throw new Error(`HTTP error status: ${postImageToCache.status}`);
          }

          const postImageToCacheData = await postImageToCache.json();

          console.log(postImageToCacheData);
        } else {
          throw new Error(
            "Image generation was not successful or no imageUrl returned"
          );
        }
      } else {
        console.log("Cached image found and added to plan");
      }
      // ====== END OF GEN IMAGE PATH

      // Calls route to create the plan comparison object
      await buildPlanComparison(postPlanResults, planId);
    } catch (error) {
      console.error("Error in getSecondTripResults:", error);
      throw error;
    }
  };

  function normalizeDestination(destination) {
    return destination
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .trim();
  }

  // API function to generate a comparison of the two plans
  const buildPlanComparison = async (plan, planId) => {
    try {
      console.log("Starting buildPlanComparison...");
      console.log("Here is plan inside buildPlanComparison: ", plan);

      if (!plan) return;

      const response = await fetch(
        `${process.env.BASE_URL}/api/geminiAPI/unknown-plan-comparison`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstDestination: {
              location: plan.plan_data.destination.location,
              overview: plan.plan_data.destination.overview,
              time_to_go: plan.plan_data.destination.time_to_go,
              estimated_cost: plan.plan_data.destination.estimated_cost,
            },
            secondDestination: {
              location: plan.plan_data.second_destination.location,
              overview: plan.plan_data.second_destination.overview,
              time_to_go: plan.plan_data.second_destination.time_to_go,
              estimated_cost: plan.plan_data.second_destination.estimated_cost,
            },
            userResponses: plan.userResponse[0].user_question_response_data,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const comparisonData = await response.json();

      console.log(
        "Here is comparisonData in buildPlanComparison: ",
        comparisonData
      );

      await postComparisonData(comparisonData, planId);

      return comparisonData;
    } catch (error) {
      console.error("Error in buildPlanComparison:", error);
      throw error; // Re-throw so calling function can handle it
    }
  };

  // Posts comparisonData (of two plans) to DB / Plan table
  const postComparisonData = async (comparisonData, planId) => {
    try {
      console.log(
        "Calling postComparisonData. Here is what's passed: ",
        comparisonData,
        planId
      );

      const response = await fetch(
        `${process.env.BASE_URL}/api/plans/add-comparison-data`,
        {
          method: "PATCH",
          headers: {
            "Content-type": "application/json",
            Cookie: req.get("Cookie"),
          },
          body: JSON.stringify({
            comparisonData: comparisonData,
            planId: planId,
          }),
        }
      );

      console.log(
        "DEBUG postComparisonData - response status:",
        response.status
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("postComparisonData response:", data);
      return data;
    } catch (error) {
      console.error("Error posting the comparison data:", error);
      throw error;
    }
  };

  // Looks for cached image based on destination name.
  const checkForCachedImage = async (planId, destination, photos_param) => {
    try {
      console.log(
        "Looking for cached image. This is planID, destination, and photos_param:",
        planId,
        photos_param
      );

      const destinationNormalized = normalizeDestination(destination ?? "");

      const response = await fetch(
        `${process.env.BASE_URL}/api/plans/check-cached-image`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Cookie: req.get("Cookie"),
          },

          body: JSON.stringify({
            destination: destinationNormalized,
            plan_id: planId,
            photos_param: photos_param,
          }),
        }
      );

      if (!response.ok) {
        return false;
      }

      // This returns a boolean (TRUE if has a cached, FALSE if not)
      const hasCachedImage = await response.json();

      console.log("hasCachedImage is returning:", hasCachedImage);
      return hasCachedImage;
    } catch (error) {
      console.error("Error finding cached image: ", error);
      return false;
    }
  };

  const postPlan = async (textData, req, planId) => {
    try {
      console.log("here is planId:", planId);
      const response = await fetch(
        `${process.env.BASE_URL}/api/users/plan-add-second-destination`,
        {
          method: "PATCH",
          headers: {
            "Content-type": "application/json",
            Cookie: req.get("Cookie"),
          },
          body: JSON.stringify({
            second_destination: textData,
            plan_id: planId,
          }),
        }
      );

      console.log("DEBUG - response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // console.log("Here is data from the postPlan response", data);
      return data;
    } catch (error) {
      console.error("Error posting the plan data:", error);
      throw error;
    }
  };

  // Main execution - don't wait for response since client disconnects
  res.json({
    status: "Background processing started",
    success: true,
  });

  // Then process in background
  try {
    // console.log("checking for cached image...");
    // const hasCachedFirstImage = await checkForCachedImage(
    //   planId,
    //   firstDestination,
    //   "photos_first_destination"
    // );
    // if (!hasCachedFirstImage) {
    //   getFirstImage();
    // }
    console.log(
      `In server processing getSecondTripResults for plan ${planId}...`
    );
    await getSecondTripResults();
    console.log(`All background processing complete for plan ${planId}`);
  } catch (error) {
    console.error("Background processing error:", error);
  }
});

export default router;
