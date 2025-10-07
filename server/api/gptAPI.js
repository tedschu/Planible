import express from "express";
const router = express.Router();
import dotenv from "dotenv";
import path from "path";
import OpenAI from "openai";
import { writeFile } from "fs/promises";
import { write } from "fs";
import { fileURLToPath } from "url";
import { Storage } from "@google-cloud/storage";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const api = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS);
const storage = new Storage({
  credentials,
  projectId: credentials.projectId,
});
const bucket = storage.bucket("dandylion-images");

router.post("/image", async (req, res) => {
  try {
    const { location, overview, userId, planId } = req.body;

    console.log(
      "Here is what was passed to the /image route:",
      location,
      overview,
      userId,
      planId
    );

    const response = await api.images.generate({
      model: "gpt-image-1",
      prompt: `Create a photo-realistic, vibrant collage-style travel photograph of ${location} showcasing 3-4 different scenes that highlight the iconic landmarks and natural beauty of ${location}. Use professional travel photography style with bright, inviting colors and arrange the scenes in a postcard-style layout with a simple border. Focus on landscapes, architecture, and cityscapes rather than individual people - if people appear, show them only as small figures in crowds or distant silhouettes to emphasize scale and atmosphere. Include the location name (${location}) prominently displayed in MODERN travel poster typography style: use bold, elegant ALL-CAPS lettering with strong contrast against the background. The text should evoke the confident, impactful style of contemporary travel posters and destination branding - think clean, bold sans-serif or refined serif fonts that command attention while maintaining sophistication. Add a subtle text treatment such as a soft shadow, outline, or semi-transparent colored background bar to ensure maximum readability and visual impact.`,
      n: 1,
      size: "1024x1024",
      output_format: "jpeg",
      // response_format: "url",
    });

    if (!response?.data?.[0]) {
      throw new Error("No image data returned from OpenAI");
    }

    const imageBuffer = Buffer.from(response.data[0].b64_json, "base64");

    // ***** Upload to Google Cloud storage ******
    const fileName = `users/${userId}/trips/${planId}/image_${Date.now()}.jpg`;
    const file = bucket.file(fileName);

    await file.save(imageBuffer, {
      metadata: {
        contentType: "image/jpg",
      },
    });

    // Gets public URL of the image
    const imageURL = `https://storage.googleapis.com/${bucket.name}/${file.name}`;

    res.json({
      success: true,
      imageUrl: imageURL,
      fileName: fileName,
    });

    //await writeFile("../client/src/assets/output.png", imageBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

router.post("/image_second", async (req, res) => {
  try {
    const { location, overview, userId, planId } = req.body;

    console.log(location, overview, userId, planId);

    const response = await api.images.generate({
      model: "gpt-image-1",
      prompt: `Create a photo-realistic, vibrant collage-style travel photograph of ${location} showcasing 3-4 different scenes that highlight the iconic landmarks and natural beauty of ${location}. Use professional travel photography style with bright, inviting colors and arrange the scenes in a postcard-style layout with a simple border. Focus on landscapes, architecture, and cityscapes rather than individual people - if people appear, show them only as small figures in crowds or distant silhouettes to emphasize scale and atmosphere. Include the location name (${location}) prominently in elegant, readable typography with good contrast, ensuring the entire text is fully visible.`,
      n: 1,
      size: "1024x1024",
      output_format: "jpeg",
      // response_format: "url",
    });

    if (response && response.data && response.data.length > 0) {
      const imageBuffer = Buffer.from(response.data[0].b64_json, "base64");

      // ***** Upload to Google Cloud storage ******
      const fileName = `users/${userId}/trips/${planId}/image_${Date.now()}.jpg`;
      const file = bucket.file(fileName);

      await file.save(imageBuffer, {
        metadata: {
          contentType: "image/jpg",
        },
      });

      // Gets public URL of the image
      const imageURL = `https://storage.googleapis.com/${bucket.name}/${file.name}`;

      return res.json({
        success: true,
        imageUrl: imageURL,
        fileName: fileName,
      });
    } else {
      return res
        .status(500)
        .json({ error: "No image data returned from OpenAi API" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
