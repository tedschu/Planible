import express from "express";
const router = express.Router();

router.post("/", async (req, res) => {
  const { planId, userId, destinationData } = req.body;

  const getFirstImage = async () => {
    try {
      // Generate image via OpenAI
      const response = await fetch(`${process.env.BASE_URL}/api/gptAPI/image`, {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          location: destinationData.destination.location,
          overview: destinationData.destination.overview,
          userId: userId,
          planId: planId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Image generation failed: ${response.status}`);
      }

      const imgData = await response.json();

      if (imgData.success && imgData.imageUrl) {
        // Update database with first image
        const postImage = await fetch(
          `${process.env.BASE_URL}/api/plans/update-first-image`,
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
          throw new Error(`Failed to update image: ${postImage.status}`);
        }

        // Cache the image
        const trimmedDestination = normalizeDestination(
          destinationData.destination.location
        );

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
          throw new Error(`Failed to cache image: ${postImageToCache.status}`);
        }

        const cacheResult = await postImageToCache.json();
        console.log("Image cached successfully:", cacheResult);

        return imgData.imageUrl;
      }
    } catch (error) {
      console.error("Error getting first image:", error);
      // Don't throw - let background process fail gracefully
    }
  };

  function normalizeDestination(destination) {
    return destination
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .trim();
  }

  try {
    console.log("Calling for getFirstImage server-side...");
    const imgUrl = await getFirstImage();
    console.log("Background image processing completed for plan:", planId);

    res.json({
      status: "Image processing copmleted",
      success: true,
      imageUrl: imgUrl,
    });
  } catch (error) {
    console.error("Background processing error:", error);
    res.status(500).json({
      status: "Image processing failed",
      success: false,
      error: error.message,
    });
  }
});

export default router;
