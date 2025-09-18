import { GoogleGenAI, Type } from "@google/genai";
import express, { response } from "express";
const router = express.Router();

import "dotenv/config"; // Use this if you are using a .env file
import { type } from "os";

// Pass the key directly from the environment variables
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const groundingTool = {
  googleSearch: {},
};

// Function to remove citations ("[37]") from the response, if found
function cleanGeminiCitations(jsonString) {
  return (
    jsonString
      // Remove single citations like [1], [12], [39]
      .replace(/\s*\[[0-9]+\]\s*/g, " ")
      // Remove multiple citations like [1, 2, 3] or [12, 25, 31, 32]
      .replace(/\s*\[[0-9]+(?:,\s*[0-9]+)*\]\s*/g, " ")
      // Remove any citations at the end of sentences
      .replace(/\.\s*\[[0-9]+(?:,\s*[0-9]+)*\]/g, ".")
      // Remove URLs in parentheses
      .replace(/\s*\(https?:\/\/[^)]+\)/g, "")
      // Remove multiple consecutive asterisks (2 or more)
      .replace(/\*{2,}/g, "")
      // Clean up multiple spaces
      .replace(/\s+/g, " ")
      // Remove trailing commas before closing braces/brackets
      .replace(/,(\s*[}\]])/g, "$1")
      // Clean up any orphaned spaces around punctuation
      .replace(/\s+([,.!?])/g, "$1")
      .trim()
  );
}

async function callGeminiAPI(contents, systemInstruction) {
  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash", // also "gemini-2.5-pro" or "flash" for lighter-weight model (faster)
      contents: contents, // this is the prompt
      config: {
        systemInstruction: systemInstruction, // this is the system prompt
        temperature: 0.5, // num 0 - 2
        // responseMimeType: "application/json", // these are for defining response objects but can't be used with grounding
        // responseSchema: {
        //   type: Type.OBJECT,
        //   properties: properties,
        //   propertyOrdering: ["destination"],
        // },
        maxOutputTokens: 30000, // Longer 10-12 day plans use ~7K tokens...
        tools: [groundingTool],
      },
    });

    // Basic safety check for response
    if (!result || !result.candidates || result.candidates.length === 0) {
      console.warn(
        "Gemini API returned no candidates or an invalid response structure."
      );
      if (result.promptFeedback) {
        console.warn(
          "Prompt feedback:",
          JSON.stringify(result.promptFeedback, null, 2)
        );
      }
      throw new Error("Gemini API did not generate content.");
    }

    console.log("This is result in the Gemini caller: ", result);
    console.log(
      "This is result.candidates[0].content.parts:",
      result.candidates[0].content.parts
    );

    const rawText = result.candidates[0].content.parts
      .map((part) => part.text)
      .join("");

    console.log("This is rawText in the Gemini caller: ", rawText);
    console.log("Total parts:", result.candidates[0].content.parts.length);
    console.log("Total text length:", rawText.length);

    // Attempts to find and remove the markdown "fences" from the response (will cause it to break)
    let jsonString;
    const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/);

    if (jsonMatch && jsonMatch[1]) {
      // ```json ... ``` block found, extract it
      jsonString = jsonMatch[1];
      console.log("JSON block extracted from markdown fences.");
    } else {
      // ```json ... ``` block not found, assume rawText is the JSON string
      console.log(
        "No markdown JSON block found, attempting to parse raw text directly."
      );
      jsonString = rawText;
    }

    // Attempt to remove citations before parsing the response
    const cleanedJsonString = cleanGeminiCitations(jsonString);
    console.log("Citations cleaned from JSON string...");

    // Attempt to parse the resulting string (either extracted or raw)
    try {
      const parsedJson = JSON.parse(cleanedJsonString);
      console.log("Successfully parsed JSON from Gemini response.");
      return parsedJson; // Return the parsed JavaScript object
    } catch (parseError) {
      console.error("Failed to parse JSON string:", parseError.message);
      // Log the string that caused the parsing error for debugging
      console.error(
        "Cleaned string that failed to parse:",
        cleanedJsonString.substring(0, 1000) + "..."
      );
      throw new Error(
        "Gemini response was not valid JSON after attempted extraction."
      );
    }

    // return result.text;
  } catch (error) {
    console.error("API call failed:", error.message);
    throw error;
  }
}

async function callGeminiAPIFlashLite(contents, systemInstruction) {
  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite", // also "gemini-2.5-pro" or "flash" for lighter-weight model (faster)
      contents: contents, // this is the prompt
      config: {
        systemInstruction: systemInstruction, // this is the system prompt
        temperature: 0.5, // num 0 - 2
        // responseMimeType: "application/json", // these are for defining response objects but can't be used with grounding
        // responseSchema: {
        //   type: Type.OBJECT,
        //   properties: properties,
        //   propertyOrdering: ["destination"],
        // },
        // tools: [groundingTool],
      },
    });

    // Basic safety check for response
    if (!result || !result.candidates || result.candidates.length === 0) {
      console.warn(
        "Gemini API returned no candidates or an invalid response structure."
      );
      if (result.promptFeedback) {
        console.warn(
          "Prompt feedback:",
          JSON.stringify(result.promptFeedback, null, 2)
        );
      }
      throw new Error("Gemini API did not generate content.");
    }

    const rawText = result.candidates[0].content.parts[0].text;

    let jsonString;
    const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/);

    if (jsonMatch && jsonMatch[1]) {
      // ```json ... ``` block found, extract it
      jsonString = jsonMatch[1];
      console.log("JSON block extracted from markdown fences.");
    } else {
      // ```json ... ``` block not found, assume rawText is the JSON string
      console.log(
        "No markdown JSON block found, attempting to parse raw text directly."
      );
      jsonString = rawText;
    }

    // Attempt to parse the resulting string (either extracted or raw)
    try {
      const parsedJson = JSON.parse(jsonString);
      console.log("Successfully parsed JSON from Gemini response.");
      return parsedJson; // Return the parsed JavaScript object
    } catch (parseError) {
      console.error("Failed to parse JSON string:", parseError.message);
      // Log the string that caused the parsing error for debugging
      console.error("String that failed to parse:", jsonString);
      throw new Error(
        "Gemini response was not valid JSON after attempted extraction."
      );
    }

    // return result.text;
  } catch (error) {
    console.error("API call failed:", error.message);
    throw error;
  }
}

router.post("/recommendation-unknown-first-gemini", async (req, res) => {
  try {
    const { firstName } = req.body;

    const responseString = JSON.stringify({
      accessibilityNeeds: req.body.accessibilityNeeds,
      accommodationPreferences: req.body.accommodationPreferences,
      budgetPriorities: req.body.budgetPriorities,
      budgetRange: req.body.budgetRange,
      departingFrom: req.body.departingFrom,
      destinationPreferences: req.body.destinationPreferences,
      dietaryRestrictions: req.body.dietaryRestrictions,
      experiencePreferences: req.body.experiencePreferences,
      maxTravelDistance: req.body.maxTravelDistance,
      otherTravelers: req.body.otherTravelers,
      placesToAvoid: req.body.placesToAvoid,
      transportationPreferences: req.body.transportationPreferences,
      travelLengthDays: req.body.travelLengthDays,
      travelMotivation: req.body.travelMotivation,
      travelTimeline: req.body.travelTimeline,
      preferredAirlines: req.body.preferredAirlines,
      preferredHotelBrands: req.body.preferredHotelBrands,
      firstName: req.body.firstName,
    });

    console.log("Here is responseString:", responseString);
    console.log("here is firstName: ", firstName);

    const contents = `Using the object below, review the questions and then the user's responses to those questions. You will then be returning recommendations on a vacation destination that you think would be the best fit for them based on their responses in the format specified below ("destination"). Only return the JSON object requested below, nothing else. Do not ask for confirmation - provide the complete JSON response immediately.

Make sure that your recommendations follow the parameters of the user's responses. For example:
* If they say they want to go to a beach destination during the fall, avoid recommending destinations where the fall is the primary hurricane season. 
* If they note that their budget is $5,000, don't recommend a vacation that will cost more than that.
* If they specify preferred airlines, prioritize destinations where those airlines have good route coverage from their departure city
* For hotel brand preferences, recommend specific properties from those brands when available, and mention loyalty benefits. If there are multiple brands in the destination, focus on properties that are a best fit based on their budget and preferences.
* If no specific brands are mentioned, focus on highly-rated accommodations within their budget

Write your response as if you were speaking to them (ex. "You will love this area..."), using their first name: ${firstName}.

Here is the user object with the questions and responses:

${responseString}

=== RESPONSE FORMAT REQUIREMENTS ===

Your response must be a single, valid JSON object with this EXACT structure:

{
  "destination": {
    "location": "string",
    "overview": "string", 
    "places_to_stay": [
      {
        "name": "string",
        "type": "string",
        "location": "string", 
        "why_recommended": "string",
        "price_range": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={name}%20{location}"
      }
    ],
    "things_to_do": [
      {
        "destination_name": "string",
        "description": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={destination_name}%20{location}"
      }
    ],
    "restaurants": [
      {
        "restaurant_name": "name of restaurant",
        "restaurant_type": "type of cuisine",
        "description": "overview of the restaurant and why it fits the user",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={restaurant_name}%20{location}"
      }
    ],
    "time_to_go": "Best months/seasons to visit based on user preferences",
    "length_of_stay": "Length of stay based on user input",
    "estimated_cost": "Cost range with brief explanation",
    "helpful_tips": "Key insights for travel to this destination",
    "what_to_pack": "Important items to pack for this destination",
    "itinerary": [
      {
        "day_num": 1,
        "summary": "Brief summary of the day's destinations",
        "morning": "Detailed recommendations for activities and dining",
        "afternoon": "Detailed recommendations for activities and dining",
        "evening": "Detailed recommendations for activities and dining"
      }
    ]
  },
  second_destination: {
    // leave this as an empty object
  }
}

FORMATTING RULES:
- Your ENTIRE response must be this single JSON object only. NO introductory sentences, NO explanations, ONLY the JSON object.
- Do NOT include markdown backticks like \`\`\`json
- Do NOT include any text outside the JSON
- Do NOT include citation numbers like [1], [12], [39] anywhere
- Do NOT include URLs in any of the ITINERARY responses. Only add URLs in the "google_maps_link" fields.
- All string values must be properly escaped
- Single-line strings only (no line breaks)
- Include 3-4 places to stay, 7-9 activities, 5 restaurants
- Create itinerary for full length of stay specified by user
- For every recommendation in places_to_stay, things_to_do, and restaurants, you must also generate a Google Maps Search URL, using "https://www.google.com/maps/search/?api=1&query=" as the default, and then adding the name (ex. restaurant name) and the location (ex. "san diego") to the end of the URL. Ensure all spaces and special characters are properly URL encoded (spaces as %20, etc.) 



=== CONTENT REQUIREMENTS ===

DETAILED REQUIREMENTS FOR EACH FIELD:

DESTINATION LOCATION:
- Must be a specific town/city or region, not the user's home city
- Should match user's climate, activity, and cultural preferences

OVERVIEW:
- Write 3-4 sentences as if speaking directly to the user
- Explain why this destination fits their specific preferences
- Use their first name and enthusiastic tone

PLACES TO STAY:
- Provide 3-4 specific accommodation recommendations
- Match user's budget and accommodation preferences (hotel/resort/airbnb/etc)
- If the user specified a preferred hotel brand, try to include at least one matching option from this brand
- Include specific resort names if they fit budget and get great reviews
- Each entry must include realistic price ranges

THINGS TO DO:
- Provide 7-9 specific, named attractions/activities that are operational and not permanently closed
- Focus on user's stated interests (cultural experiences = historical sites, festivals like Mardi Gras)
- Don't just list popular tourist spots - choose activities that match their preferences
- Reference quality and reviews when recommending
- Each activity needs 2-3 sentences explaining why it fits their preferences

RESTAURANTS:
- Provide 5 specific restaurant recommendations that are operational and not permanently closed
- Include restaurant names, not just cuisine types
- Focus on highly-rated establishments that match user's dining preferences
- Consider any dietary restrictions mentioned
- Include approximate price ranges ($ to $$$$)
- Note if reservations are typically required
- Mention specific signature dishes or specialties
- CRITICAL: Only recommend restaurants that are confirmed to be currently operating. Verify that the establishment is not permanently closed before recommending it. 

TIME TO GO:
- Identify the optimal months/seasons for visiting this destination considering:
  * Weather patterns (temperature, rainfall, humidity)
  * Peak tourist seasons and crowd levels
  * Local events, festivals, or seasonal attractions
  * Typical pricing fluctuations throughout the year
- Compare the user's specified travel dates against these optimal conditions
- If there's a mismatch, explicitly address it. Examples:
  * "Your dates coincide with [major event] which means higher prices and crowds"
  * "Visiting in [month] means you'll experience [specific weather conditions]"
- Provide specific month recommendations, not just seasons
- Include brief reasoning for the recommendations

ESTIMATED COST:
- Provide a specific dollar range for the TOTAL trip cost (e.g., "$2,800-3,500 for 2 people" or "$1,400-1,800 per person")
- Compare user's travel dates to typical pricing:
  * "Your [month] dates are peak season - expect 20-30% higher costs"
  * "Traveling in [month] offers 15-25% savings compared to peak season"
  * "Your dates coincide with [event/holiday] causing elevated hotel rates"
- Reference the user's stated budget and address feasibility:
  * If budget aligns: "This fits comfortably within your $X budget"
  * If budget is tight: "This may stretch your $X budget - consider [specific cost-saving suggestions]"
  * If budget is too low: "Your $X budget may be challenging - typical costs are [amount] for this destination"
- Base estimates on the specific destination, travel style, and group size mentioned by the user
- EXAMPLE estimated_cost response: "$3,200-4,100 for 2 people (Flights: $800-1,200, Hotels: $150-200/night, Food: $120-150/day, Activities: $400-600). Your June dates are peak season with 25% higher hotel rates. This aligns well with your $4,000 budget, leaving room for souvenirs and unexpected experiences."

HELPFUL TIPS: 
- Provide 3-4 practical, destination-specific insights covering:
  * Transportation: Best ways to get around the city/area, local transport options, traffic patterns, parking considerations
  * Local customs: Cultural etiquette, tipping practices, business hours, local holidays that might affect travel
  * Money matters: Preferred payment methods, currency exchange tips, typical costs for everyday items
  * Communication: Language barriers, useful phrases, wifi availability
  * Timing insights: Best times to visit attractions, restaurant reservation practices, local rush hours
- Focus on insider knowledge that tourists often overlook
- DO NOT include packing lists, clothing recommendations, or what to bring
- Prioritize information that could prevent problems or enhance the experience
- Make tips actionable and specific to this destination
- EXAMPLE helpful_tips response: "Public transportation is excellent - get a 7-day MetroCard for $32. Restaurants typically open late (8-9 PM for dinner). Tipping 18-20% is expected at sit-down restaurants. Many attractions offer skip-the-line passes that save 1-2 hours during peak season. WiFi is widely available, but cell service can be spotty in the subway."

WHAT TO PACK:
- Provide destination-specific packing recommendations based on:
  * Local weather conditions during the user's travel dates
  * Planned activities and attractions mentioned in the itinerary
  * Local dress codes and cultural expectations
  * Practical items specific to this destination's challenges
- Consider the user's accommodation type (hotel amenities vs. vacation rental needs)
- Account for planned activities that require special gear or clothing
- EXAMPLE what_to_pack response: "Clothing: Lightweight, breathable fabrics for 85°F+ heat; modest attire for temple visits (long pants, covered shoulders). Footwear: Comfortable walking shoes for cobblestone streets, water shoes for beach activities. Electronics: Universal adapter (Type G), portable charger for long sightseeing days. Health: SPF 50+ sunscreen, insect repellent for evening outdoor dining, electrolyte packets for hot weather. Documents: Passport, travel insurance, downloaded offline maps. Essentials: Reusable water bottle (many fountains available), small day pack for market visits."

ITINERARY:
- Create day-by-day plans for the full length of stay specified by user
- Include specific timing (morning/afternoon/evening)
- Use actual restaurant and attraction names from your recommendations above
- If the user mentions shopping or visiting commercial districts, provide:
  * Overview of the area's shopping character (e.g., "SoHo is known for high-end boutiques and artist studios")
  * 2-3 specific store names with brief descriptions of their specialty
  * Types of unique items or brands available in that district. Example: "The Mission District offers eclectic vintage and local designer shops. Visit Painted Bird for handmade jewelry and Community Thrift for unique vintage finds."
- For dining options, include a primary recommendation and an alternative when:
  * The trip is 2+ days long
  * You're recommending the same cuisine type multiple times
  * The primary option is expensive/upscale (offer a casual alternative)
  * For example: "For your farewell dinner, enjoy classic Italian at La Scarola. If you want a break from Italian food, though, check out Beatrix in River North for modern American food."
- Plan logical geographic flow to minimize travel time
- Include transportation suggestions between activities
- Provide weather backup options
- Ensure realistic pacing with appropriate time allocations
- Each day should have 100-150 words minimum of detailed planning
- Do not include URLs in any of the fields for the itineraries
- This field is REQUIRED and must be included


Before responding, verify:
1. Response is single JSON object with only "destination" at top level
2. All fields including "itinerary" are inside "destination" object  
3. No citation numbers or markdown formatting included
4. Structure matches the example exactly
5. Your response must be parseable by JSON.parse() with no modifications.`;

    const systemInstruction =
      "Imagine that you are a travel agent, but with all of the information from the internet at your disposal. You are helping users find a vacation destination that best fits their preferences based on information that they give you. You should respond with a sense of humor, and enthusiasm for the trip that they are planning. ";

    const response = await callGeminiAPI(contents, systemInstruction);

    console.log("This is response from the prompt:", response);

    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// Call to get second set of recommendations (server-side)
router.post("/recommendation-unknown-second-gemini", async (req, res) => {
  try {
    const { firstName, firstDestination } = req.body;

    // "stringify" the data to pass to Anthropic, e.g. convert the data object to a string
    const responseString = JSON.stringify({
      accessibilityNeeds: req.body.accessibilityNeeds,
      accommodationPreferences: req.body.accommodationPreferences,
      budgetPriorities: req.body.budgetPriorities,
      budgetRange: req.body.budgetRange,
      departingFrom: req.body.departingFrom,
      destinationPreferences: req.body.destinationPreferences,
      dietaryRestrictions: req.body.dietaryRestrictions,
      experiencePreferences: req.body.experiencePreferences,
      maxTravelDistance: req.body.maxTravelDistance,
      otherTravelers: req.body.otherTravelers,
      placesToAvoid: req.body.placesToAvoid,
      transportationPreferences: req.body.transportationPreferences,
      travelLengthDays: req.body.travelLengthDays,
      travelMotivation: req.body.travelMotivation,
      travelTimeline: req.body.travelTimeline,
      preferredAirlines: req.body.preferredAirlines,
      preferredHotelBrands: req.body.preferredHotelBrands,
      firstName: firstName,
      firstDestination: firstDestination,
    });

    const contents = `Using the object below, review the questions and then the user's responses to those questions. You will then be returning recommendations on a vacation destination that you think would be the best fit for them based on their responses in the format specified below ("destination"). 

    This destination recommendation must be COMPLETELY SEPARATE AND UNRELATED to ${firstDestination}. Do not reference any attractions, restaurants, or accommodations from ${firstDestination}. This is an entirely different vacation option. 

    Make sure that your recommendations follow the parameters of the user's responses. For example:
    * If they say they want to go to a beach destination during the fall, avoid recommending destinations where the fall is the primary hurricane season. 
    * If they note that their budget is $5,000, don't recommend a vacation that will cost more than that.
    * If they specify preferred airlines, prioritize destinations where those airlines have good route coverage from their departure city
    * For hotel brand preferences, recommend specific properties from those brands when available, and mention loyalty benefits. If there are multiple brands in the destination, focus on properties that are a best fit based on their budget and preferences.
    * If no specific brands are mentioned, focus on highly-rated accommodations within their budget

    Write your response as if you were speaking to them (ex. "You will love this area..."), using their first name: ${firstName}.

    Here is the user object with the questions and responses:

${responseString}

=== RESPONSE FORMAT REQUIREMENTS ===

Your response must be a single, valid JSON object with this EXACT structure.

{
  "location": "string",
  "overview": "string", 
  "places_to_stay": [
    {
      "name": "string",
      "type": "string",
      "location": "string", 
      "why_recommended": "string",
      "price_range": "string",
      "google_maps_link": "https://www.google.com/maps/search/?api=1&query={name}%20{location}"
    }
  ],
  "things_to_do": [
    {
      "destination_name": "string",
      "description": "string",
      "google_maps_link": "https://www.google.com/maps/search/?api=1&query={destination_name}%20{location}"
    }
  ],
  "restaurants": [
    {
      "restaurant_name": "name of restaurant",
      "restaurant_type": "type of cuisine",
      "description": "overview of the restaurant and why it fits the user",
      "google_maps_link": "https://www.google.com/maps/search/?api=1&query={restaurant_name}%20{location}"
    }
  ],
  "time_to_go": "Best months/seasons to visit based on user preferences",
  "length_of_stay": "Length of stay based on user input",
  "estimated_cost": "Cost range with brief explanation",
  "helpful_tips": "Key insights for travel to this destination",
  "what_to_pack": "Important items to pack for this destination",
  "itinerary": [
    {
      "day_num": 1,
      "summary": "Brief summary of the day's destinations",
      "morning": "Detailed recommendations for activities and dining",
      "afternoon": "Detailed recommendations for activities and dining",
      "evening": "Detailed recommendations for activities and dining"
    }
  ]
}


FORMATTING RULES:
- Your ENTIRE response must be this single JSON object only. NO introductory sentences, NO explanations, ONLY the JSON object.
- Do NOT include markdown backticks like \`\`\`json
- Do NOT include any text outside the JSON
- Do NOT include citation numbers like [1], [12], [39] anywhere
- All string values must be properly escaped
- Single-line strings only (no line breaks)
- Include 3-4 places to stay, 7-9 activities, 5 restaurants
- Create itinerary for full length of stay specified by user
- Do NOT include URLs in any of the ITINERARY responses. Only add URLs in the "google_maps_link" fields.
- Do NOT include any recommendations from ${firstDestination} or any other location
- For every recommendation in places_to_stay, things_to_do, and restaurants, you must also generate a Google Maps Search URL, using "https://www.google.com/maps/search/?api=1&query=" as the default, and then adding the name (ex. restaurant name) and the location (ex. "san diego") to the end of the URL. Ensure all spaces and special characters are properly URL encoded (spaces as %20, etc.) 

=== CONTENT REQUIREMENTS ===

DETAILED REQUIREMENTS FOR EACH FIELD:

LOCATION:
- Must be a specific town/city or region, not the user's home city
- Should match user's climate, activity, and cultural preferences

OVERVIEW:
- Write 3-4 sentences as if speaking directly to the user
- Explain why this destination fits their specific preferences
- Use their first name and enthusiastic tone

PLACES TO STAY:
- Provide 3-4 specific accommodation recommendations
- Match user's budget and accommodation preferences (hotel/resort/airbnb/etc)
- If the user specified a preferred hotel brand, try to include at least one matching option from this brand
- Include specific resort names if they fit budget and get great reviews
- Each entry must include realistic price ranges

THINGS TO DO:
- Provide 7-9 specific, named attractions/activities that are operational and not permanently closed
- Focus on user's stated interests (cultural experiences = historical sites, festivals like Mardi Gras)
- Don't just list popular tourist spots - choose activities that match their preferences
- Reference quality and reviews when recommending
- Each activity needs 2-3 sentences explaining why it fits their preferences

RESTAURANTS:
- Provide 5 specific restaurant recommendations that are operational and not permanently closed
- Include restaurant names, not just cuisine types
- Focus on highly-rated establishments that match user's dining preferences
- Consider any dietary restrictions mentioned
- Include approximate price ranges ($ to $$$$)
- Note if reservations are typically required
- Mention specific signature dishes or specialties
- CRITICAL: Only recommend restaurants that are confirmed to be currently operating. Verify that the establishment is not permanently closed before recommending it. 

TIME TO GO:
- Identify the optimal months/seasons for visiting this destination considering:
  * Weather patterns (temperature, rainfall, humidity)
  * Peak tourist seasons and crowd levels
  * Local events, festivals, or seasonal attractions
  * Typical pricing fluctuations throughout the year
- CRITICALLY IMPORTANT: Compare the user's specified travel dates against these optimal conditions
- If there's a mismatch, explicitly address it. Examples:
  * "You're planning to visit during hurricane season (June-November)"
  * "Your dates coincide with [major event] which means higher prices and crowds"
  * "Visiting in [month] means you'll experience [specific weather conditions]"
- Provide specific month recommendations, not just seasons
- Include brief reasoning for the recommendations

ESTIMATED COST:
- Provide a specific dollar range for the TOTAL trip cost (e.g., "$2,800-3,500 for 2 people" or "$1,400-1,800 per person")
- Break down the estimate into major categories:
  * Round-trip flights: $ range
  * Accommodation: $ per night range  
  * Food: $ per day range
  * Activities/attractions: $ total range
- CRITICALLY IMPORTANT: Compare user's travel dates to typical pricing:
  * "Your [month] dates are peak season - expect 20-30% higher costs"
  * "Traveling in [month] offers 15-25% savings compared to peak season"
  * "Your dates coincide with [event/holiday] causing elevated hotel rates"
- Reference the user's stated budget and address feasibility:
  * If budget aligns: "This fits comfortably within your $X budget"
  * If budget is tight: "This may stretch your $X budget - consider [specific cost-saving suggestions]"
  * If budget is too low: "Your $X budget may be challenging - typical costs are [amount] for this destination"
- Base estimates on the specific destination, travel style, and group size mentioned by the user
- EXAMPLE estimated_cost response: "$3,200-4,100 for 2 people (Flights: $800-1,200, Hotels: $150-200/night, Food: $120-150/day, Activities: $400-600). Your June dates are peak season with 25% higher hotel rates. This aligns well with your $4,000 budget, leaving room for souvenirs and unexpected experiences."

HELPFUL TIPS: 
- Provide 3-4 practical, destination-specific insights covering:
  * Transportation: Best ways to get around the city/area, local transport options, traffic patterns, parking considerations
  * Local customs: Cultural etiquette, tipping practices, business hours, local holidays that might affect travel
  * Money matters: Preferred payment methods, currency exchange tips, typical costs for everyday items
  * Communication: Language barriers, useful phrases, wifi availability
  * Timing insights: Best times to visit attractions, restaurant reservation practices, local rush hours
- Focus on insider knowledge that tourists often overlook
- DO NOT include packing lists, clothing recommendations, or what to bring
- Prioritize information that could prevent problems or enhance the experience
- Make tips actionable and specific to this destination
- EXAMPLE helpful_tips response: "Public transportation is excellent - get a 7-day MetroCard for $32. Restaurants typically open late (8-9 PM for dinner). Tipping 18-20% is expected at sit-down restaurants. Many attractions offer skip-the-line passes that save 1-2 hours during peak season. WiFi is widely available, but cell service can be spotty in the subway."

WHAT TO PACK:
- Provide destination-specific packing recommendations based on:
  * Local weather conditions during the user's travel dates
  * Planned activities and attractions mentioned in the itinerary
  * Local dress codes and cultural expectations
  * Practical items specific to this destination's challenges
- Consider the user's accommodation type (hotel amenities vs. vacation rental needs)
- Account for planned activities that require special gear or clothing
- EXAMPLE what_to_pack response: "Clothing: Lightweight, breathable fabrics for 85°F+ heat; modest attire for temple visits (long pants, covered shoulders). Footwear: Comfortable walking shoes for cobblestone streets, water shoes for beach activities. Electronics: Universal adapter (Type G), portable charger for long sightseeing days. Health: SPF 50+ sunscreen, insect repellent for evening outdoor dining, electrolyte packets for hot weather. Documents: Passport, travel insurance, downloaded offline maps. Essentials: Reusable water bottle (many fountains available), small day pack for market visits."

ITINERARY:
- Create day-by-day plans for the full length of stay specified by user
- Include specific timing (morning/afternoon/evening)
- Use actual restaurant and attraction names from your recommendations above
- If the user mentions shopping or visiting commercial districts, provide:
  * Overview of the area's shopping character (e.g., "SoHo is known for high-end boutiques and artist studios")
  * 2-3 specific store names with brief descriptions of their specialty
  * Types of unique items or brands available in that district. Example: "The Mission District offers eclectic vintage and local designer shops. Visit Painted Bird for handmade jewelry and Community Thrift for unique vintage finds."
- For dining options, include a primary recommendation and an alternative when:
  * The trip is 2+ days long
  * You're recommending the same cuisine type multiple times
  * The primary option is expensive/upscale (offer a casual alternative)
  * For example: "For your farewell dinner, enjoy classic Italian at La Scarola. If you want a break from Italian food, though, check out Beatrix in River North for modern American food."
- Plan logical geographic flow to minimize travel time
- Include transportation suggestions between activities
- Provide weather backup options
- Ensure realistic pacing with appropriate time allocations
- Do not include URLs in any of the itinerary responses.
- Each day should have 100-150 words minimum of detailed planning


Before responding, verify:
1. Response is single JSON object with only "destination" at top level
2. All fields including "itinerary" are inside "destination" object  
3. No citation numbers or markdown formatting included
4. Structure matches the example exactly
5. Your response must be parseable by JSON.parse() with no modifications.`;

    const systemInstruction =
      "Imagine that you are a travel agent, but with all of the information from the internet at your disposal. You are helping users find a vacation destination that best fits their preferences based on information that they give you. You should respond with a sense of humor, and enthusiasm for the trip that they are planning. ";

    const response = await callGeminiAPI(contents, systemInstruction);

    console.log("This is response from the prompt:", response);

    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// "Known" path (e.g. user knows destination already) call to get recommendations
router.post("/recommendation-known-gemini", async (req, res) => {
  try {
    const { firstName } = req.body;

    // "stringify" the data to pass to Anthropic, e.g. convert the data object to a string
    const responseString = JSON.stringify({
      destination: req.body.destination,
      departingFrom: req.body.departingFrom,
      datesTraveling: req.body.datesTraveling,
      otherTravelers: req.body.otherTravelers,
      plansSoFar: req.body.plansSoFar,
      budgetRange: req.body.budgetRange,
      budgetPriorities: req.body.budgetPriorities,
      tripStyleActivities: req.body.tripStyleActivities,
      dietaryRestrictions: req.body.dietaryRestrictions,
      placesToAvoid: req.body.placesToAvoid,
      accommodationPreferences: req.body.accommodationPreferences,
      transportationPreferences: req.body.transportationPreferences,
      accessibilityNeeds: req.body.accessibilityNeeds,
      exploreSurroundingAreas: req.body.exploreSurroundingAreas,
      preferredHotelBrands: req.body.preferredHotelBrands,
      firstName: req.body.firstName,
    });

    console.log(responseString);

    const contents = `Using the object below, review the questions and then the user's responses to those questions. You will then be returning vacation recommendations that you think would be the best fit for them based on their responses in the format specified below. Only return the JSON object requested below, nothing else. 

Make sure that your recommendations follow the parameters of the user's responses. For example:
* If they note that their budget is $5,000, don't recommend a vacation that will cost more than that.
* For hotel brand preferences, recommend specific properties from those brands when available, and mention loyalty benefits. If there are multiple brands in the destination, focus on properties that are a best fit based on their budget and preferences.
* If no specific brands are mentioned, focus on highly-rated accommodations within their budget

Write your response as if you were speaking to them (ex. "You will love this area..."), using their first name: ${firstName}.

Here is the user object with the questions and responses:

${responseString}

=== RESPONSE FORMAT REQUIREMENTS ===

Your response must be a single, valid JSON object with this EXACT structure. 

{
  "destination": {
    "location": "string",
    "overview": "string",
    "places_to_stay": [
      {
        "name": "string",
        "type": "string", 
        "location": "string",
        "why_recommended": "string",
        "price_range": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={name}%20{location}"
      }
    ],
    "things_to_do": [
      {
        "destination_name": "string",
        "description": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={destination_name}%20{location}"
      }
    ],
    "restaurants": [
      {
        "restaurant_name": "string",
        "restaurant_type": "string",
        "description": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={restaurant_name}%20{location}"
      }
    ],
    "time_to_go": "string",
    "length_of_stay": "string",
    "estimated_cost": "string", 
    "helpful_tips": "string",
    "what_to_pack": "string",
    "itinerary": [
      {
        "day_num": 1,
        "summary": "string",
        "morning": {
          "time": "9AM - 12PM",
          "activities": "string",
          "dining": "string"
        },
        "afternoon": {
          "time": "12PM - 5PM", 
          "activities": "string",
          "dining": "string"
        },
        "evening": {
          "time": "5PM - 9PM",
          "activities": "string", 
          "dining": "string"
        }
      }
    ]
  }
}

FORMATTING RULES:
- Your ENTIRE response must be this single JSON object only. NO introductory sentences, NO explanations, ONLY the JSON object.
- Do NOT include markdown backticks like \`\`\`json
- Do NOT include any text outside the JSON
- Do NOT include citation numbers like [1], [12], [39] anywhere
- All string values must be properly escaped
- Single-line strings only (no line breaks)
- Include 3-4 places to stay, 7-9 activities, 5 restaurants
- Create itinerary for full length of stay specified by user
- Do NOT include URLs in any of the ITINERARY responses. Only add URLs in the "google_maps_link" fields.
- For every recommendation in places_to_stay, things_to_do, and restaurants, you must also generate a Google Maps Search URL, using "https://www.google.com/maps/search/?api=1&query=" as the default, and then adding the name (ex. restaurant name) and the location (ex. "san diego") to the end of the URL. Ensure all spaces and special characters are properly URL encoded (spaces as %20, etc.) 


=== CONTENT REQUIREMENTS ===

DETAILED REQUIREMENTS FOR EACH FIELD:

DESTINATION LOCATION:
- Must be a specific town/city or region, not the user's home city
- Should match user's climate, activity, and cultural preferences

OVERVIEW:
- Write 3-4 sentences as if speaking directly to the user
- Explain why this destination fits their specific preferences
- Use their first name and enthusiastic tone

PLACES TO STAY:
- Provide 3-4 specific accommodation recommendations
- Match user's budget and accommodation preferences (hotel/resort/airbnb/etc)
- Include specific resort names if they fit budget and get great reviews
- If the user specified a preferred hotel brand, try to include at least one matching option from this brand
- Each entry must include realistic price ranges

THINGS TO DO:
- Provide 7-9 specific, named attractions/activities that are operational and not permanently closed
- Focus on user's stated interests (cultural experiences = historical sites, festivals like Mardi Gras)
- Don't just list popular tourist spots - choose activities that match their preferences
- Reference quality and reviews when recommending
- Each activity needs 2-3 sentences explaining why it fits their preferences

RESTAURANTS:
- Provide 5 specific restaurant recommendations that are operational and not permanently closed
- Include restaurant names, not just cuisine types
- Focus on highly-rated establishments that match user's dining preferences
- Consider any dietary restrictions mentioned
- Include approximate price ranges ($ to $$$$)
- Note if reservations are typically required
- Mention specific signature dishes or specialties
- CRITICAL: Only recommend restaurants that are confirmed to be currently operating. Verify that the establishment is not permanently closed before recommending it. 

TIME TO GO:
- Identify the optimal months/seasons for visiting this destination considering:
  * Weather patterns (temperature, rainfall, humidity)
  * Peak tourist seasons and crowd levels
  * Local events, festivals, or seasonal attractions
  * Typical pricing fluctuations throughout the year
- Compare the user's specified travel dates against these optimal conditions
- If there's a mismatch, explicitly address it. Examples:
  * "You're planning to visit during hurricane season (June-November)"
  * "Your dates coincide with [major event] which means higher prices and crowds"
  * "Visiting in [month] means you'll experience [specific weather conditions]"
- Provide specific month recommendations, not just seasons
- Include brief reasoning for the recommendations

ESTIMATED COST:
- Provide a specific dollar range for the TOTAL trip cost (e.g., "$2,800-3,500 for 2 people" or "$1,400-1,800 per person")
- Compare user's travel dates to typical pricing:
  * "Your [month] dates are peak season - expect 20-30% higher costs"
  * "Traveling in [month] offers 15-25% savings compared to peak season"
  * "Your dates coincide with [event/holiday] causing elevated hotel rates"
- Reference the user's stated budget and address feasibility:
  * If budget aligns: "This fits comfortably within your $X budget"
  * If budget is tight: "This may stretch your $X budget - consider [specific cost-saving suggestions]"
  * If budget is too low: "Your $X budget may be challenging - typical costs are [amount] for this destination"
- Base estimates on the specific destination, travel style, and group size mentioned by the user
- EXAMPLE estimated_cost response: "$3,200-4,100 for 2 people (Flights: $800-1,200, Hotels: $150-200/night, Food: $120-150/day, Activities: $400-600). Your June dates are peak season with 25% higher hotel rates. This aligns well with your $4,000 budget, leaving room for souvenirs and unexpected experiences."

HELPFUL TIPS: 
- Provide 3-4 practical, destination-specific insights covering:
  * Transportation: Best ways to get around the city/area, local transport options, traffic patterns, parking considerations
  * Local customs: Cultural etiquette, tipping practices, business hours, local holidays that might affect travel
  * Money matters: Preferred payment methods, currency exchange tips, typical costs for everyday items
  * Communication: Language barriers, useful phrases, wifi availability
  * Timing insights: Best times to visit attractions, restaurant reservation practices, local rush hours
- Focus on insider knowledge that tourists often overlook
- DO NOT include packing lists, clothing recommendations, or what to bring
- Prioritize information that could prevent problems or enhance the experience
- Make tips actionable and specific to this destination
- EXAMPLE helpful_tips response: "Public transportation is excellent - get a 7-day MetroCard for $32. Restaurants typically open late (8-9 PM for dinner). Tipping 18-20% is expected at sit-down restaurants. Many attractions offer skip-the-line passes that save 1-2 hours during peak season. WiFi is widely available, but cell service can be spotty in the subway."

WHAT TO PACK:
- Provide destination-specific packing recommendations based on:
  * Local weather conditions during the user's travel dates
  * Planned activities and attractions mentioned in the itinerary
  * Local dress codes and cultural expectations
  * Practical items specific to this destination's challenges
- Consider the user's accommodation type (hotel amenities vs. vacation rental needs)
- Account for planned activities that require special gear or clothing
- EXAMPLE what_to_pack response: "Clothing: Lightweight, breathable fabrics for 85°F+ heat; modest attire for temple visits (long pants, covered shoulders). Footwear: Comfortable walking shoes for cobblestone streets, water shoes for beach activities. Electronics: Universal adapter (Type G), portable charger for long sightseeing days. Health: SPF 50+ sunscreen, insect repellent for evening outdoor dining, electrolyte packets for hot weather. Documents: Passport, travel insurance, downloaded offline maps. Essentials: Reusable water bottle (many fountains available), small day pack for market visits."

ITINERARY:
- Create day-by-day plans for the full length of stay specified by user
- Include specific timing (morning/afternoon/evening)
- Use actual restaurant and attraction names from your recommendations above, in addition to other dining options and attractions that fit the user's plan.
- For dining options, include a primary recommendation and an alternative when:
  * The trip is 2+ days long
  * You're recommending the same cuisine type multiple times
  * The primary option is expensive/upscale (offer a casual alternative)
  * For example: "For your farewell dinner, enjoy classic Italian at La Scarola. If you want a break from Italian food, though, check out Beatrix in River North for modern American food."
- If the user mentions shopping or visiting commercial districts, provide:
  * Overview of the area's shopping character (e.g., "SoHo is known for high-end boutiques and artist studios")
  * 2-3 specific store names with brief descriptions of their specialty
  * Types of unique items or brands available in that district. Example: "The Mission District offers eclectic vintage and local designer shops. Visit Painted Bird for handmade jewelry and Community Thrift for unique vintage finds."
- Plan logical geographic flow to minimize travel time
- Include transportation suggestions between activities
- Provide weather backup options
- Ensure realistic pacing with appropriate time allocations
- Each day should have 100-150 words minimum of detailed planning
- Do not include URLs in any of the itinerary responses.


Before responding, verify:
1. Response is single JSON object with only "destination" at top level
2. All fields including "itinerary" are inside "destination" object  
3. No citation numbers or markdown formatting included
4. Structure matches the example exactly
5. Your response must be parseable by JSON.parse() with no modifications.`;

    const systemInstruction =
      "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

    const response = await callGeminiAPI(contents, systemInstruction);

    console.log(response);
    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// *********** THIS IS A TEST VERSION OF THE API CALL ****************
// I AM TESTING WHETHER STREAMLINING THE PROMPT REDUCES THE LATENCY OF RESPONSE
// "Known" path (e.g. user knows destination already) call to get recommendations
router.post("/recommendation-known-gemini-test", async (req, res) => {
  try {
    const { firstName } = req.body;

    // "stringify" the data to pass to Anthropic, e.g. convert the data object to a string
    const responseString = JSON.stringify({
      destination: req.body.destination,
      departingFrom: req.body.departingFrom,
      datesTraveling: req.body.datesTraveling,
      otherTravelers: req.body.otherTravelers,
      plansSoFar: req.body.plansSoFar,
      budgetRange: req.body.budgetRange,
      budgetPriorities: req.body.budgetPriorities,
      tripStyleActivities: req.body.tripStyleActivities,
      dietaryRestrictions: req.body.dietaryRestrictions,
      placesToAvoid: req.body.placesToAvoid,
      accommodationPreferences: req.body.accommodationPreferences,
      transportationPreferences: req.body.transportationPreferences,
      accessibilityNeeds: req.body.accessibilityNeeds,
      exploreSurroundingAreas: req.body.exploreSurroundingAreas,
      preferredHotelBrands: req.body.preferredHotelBrands,
      firstName: req.body.firstName,
    });

    console.log(responseString);

    const contents = `
    Generate vacation recommendations based on user responses. Follow their budget constraints, hotel brand preferences, and stated preferences. Write conversationally using their first name: ${firstName}.

User data: ${responseString}

Return this exact JSON structure:

{
  "destination": {
    "location": "string", // Specific city/region matching user preferences
    "overview": "string", // 3-4 sentences explaining fit, use first name
    "places_to_stay": [ // 3-4 specific accommodations with realistic prices. If the user specified a preferred hotel brand, try to include at least one matching option from this brand.
      {
        "name": "string",
        "type": "string", 
        "location": "string",
        "why_recommended": "string",
        "price_range": "string",
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={name}%20{location}"
      }
    ],
    "things_to_do": [ // 7-9 specific, currently operational attractions matching interests
      {
        "destination_name": "string",
        "description": "string", // 2-3 sentences why it fits preferences
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={destination_name}%20{location}"
      }
    ],
    "restaurants": [ // 5 specific, operational (not permanently closed) restaurants with price ranges
      {
        "restaurant_name": "string",
        "restaurant_type": "string",
        "description": "string", // Include specialties, mention if reservations needed and approximate price ranges ($ to $$$$)
        "google_maps_link": "https://www.google.com/maps/search/?api=1&query={restaurant_name}%20{location}"
      }
    ],
    "time_to_go": "string", // Optimal months considering weather/crowds/pricing/key events vs user dates
    "length_of_stay": "string",
    "estimated_cost": "string", // Total trip cost range, compare to user budget and travel dates
    "helpful_tips": "string", // 3-4 practical insights: transport, customs, money, timing
    "what_to_pack": "string", // Weather-appropriate items for planned activities
    "itinerary": [ // Day-by-day for full stay, 200-300 words per day. Use a logical geographic flow to minimize travel time and transportation suggestions between activities where appropriate. Use recommended dining and activities where applicable, and provide alternative suggestions as well, particularly for dinner. 
      {
        "day_num": 1,
        "summary": "string",
        "morning": {
          "time": "9AM - 12PM",
          "activities": "string", // Use recommended attractions where possible
          "dining": "string"
        },
        "afternoon": {
          "time": "12PM - 5PM", 
          "activities": "string",
          "dining": "string"
        },
        "evening": {
          "time": "5PM+",
          "activities": "string", 
          "dining": "string"
        }
      }
    ]
  }
}

CRITICAL RULES:
- Return ONLY the JSON object, no other text
- Do NOT use markdown backticks or \`\`\`json
- Do NOT include citation numbers [1], [12], etc.
- Single-line strings only (no line breaks)
- Generate Google Maps URLs for all recommendations (URL encode spaces as %20)
- Do NOT include URLs in itinerary text, only in google_maps_link fields
- Verify all restaurants/attractions are currently operational
- Must be parseable by JSON.parse() without modification`;

    const systemInstruction =
      "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

    const response = await callGeminiAPI(contents, systemInstruction);

    console.log(response);
    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// "Unknown" path comparison of two plans
router.post("/unknown-plan-comparison", async (req, res) => {
  try {
    const { firstDestination, secondDestination, userResponses } = req.body;
    console.log(
      "Here is the data from inside unknown-plan-comparison Gemini route: ",
      firstDestination,
      secondDestination,
      userResponses
    );

    const contents = `Using the first two objects below (firstDestination, secondDestination), which both represent a vacation destination, respond with a detailed comparison of the two destinations according to the format specified below. The third object (userResponses) contains the user's responses that helped to determine these destinations - use these as well to understand the user's preferences and location.

    Each field should be approached as a comparison criteria. For example, in cost, you are comparing the cost estimates of "firstDestination" and "secondDestination," noting if one is likely to be more expensive, and if it aligns better with the budget.

firstDestination: ${JSON.stringify(firstDestination, null, 2)}

secondDestination: ${JSON.stringify(secondDestination, null, 2)}

userResponses: ${JSON.stringify(userResponses, null, 2)}


=== RESPONSE FORMAT REQUIREMENTS ===

Your response must be a single, valid JSON object with this EXACT structure. 

{
  "cost": {
    "firstDestination": "string",
    "secondDestination": "string"
  },
  "travel_distance": {
    "firstDestination": "string",
    "secondDestination": "string"
  },
  "experience_highlights": "string",
  "travel_timing": "string",
  "budget_highlights": "string",
  "cultural_and_language_highlights": "string",
  "other_tips": "string"
}

FORMATTING RULES:
- Your ENTIRE response must be this single JSON object only
- Do NOT include markdown backticks like \`\`\`json
- Do NOT include any text outside the JSON
- Do NOT include citation numbers like [1], [12], [39] anywhere
- All string values must be properly escaped
- Single-line strings only (no line breaks)


=== CONTENT REQUIREMENTS ===

DETAILED REQUIREMENTS FOR EACH FIELD:

COST:
- Using the cost estimates from each destination object (firstDestination, secondDestination), respond with the cost estimate for each destination.
- Do NOT include currency conversion information, budget analysis, or additional context here.
- Respond ONLY with this EXACT format: 
    * "firstDestination": "$[amount range] for [X] days"
    * "secondDestination": "$[amount range] for [X] days"
- Example: "firstDestination": "$2,500-3,200 for 7 days"
- Any currency conversion or budget suitability analysis belongs ONLY in the "budget_highlights" section, NOT here.

TRAVEL DISTANCE:
- Write a very succinct comparison of generalized travel distances (in miles / kilometers) and estimated travel times (in hours) from the user's home location to each destination, comparing between firstDestination and secondDestination.
- Use the most likely form of transportation from the user's home location to each destination, unless the user has specified their method of transportation in userResponse (for example, flying or driving)
- Respond with this format:
  * "firstDestination": "Flight of ~2,000 miles (8 hours in total)."

EXPERIENCE HIGHLIGHTS:
- Reviewing the user's responses (specifically "experiencePreferences" and "travelMotivation") and the two travel destinations, respond with a brief 1-2 sentence comparison focusing on the distinctions between the two destinations, and which of the two destinations may be most suitable for those experience prerferences.
- For example, if the user notes that they want to visit a coral reef, but also mentions wanting michelin-star restaurants, you may note that a more urban destination near a reef is preferable for this preference than another that is more remote.

BUDGET HIGHLIGHTS: 
- Reviewing the budgetPriorities and budgetRange portions of the user's responses, analyze and compare the two destination locations to determine which is more suitable for the user's budget.
- Keep response to 2-3 sentences maximum.
- Include factors like: currency conversion advantages, value for money, alignment with stated budget range, and budget priority preferences.
- Focus on practical budget comparison, not general destination descriptions.

TRAVEL TIMING: 
- Analyze and compare the two destination locations and respond (1-2 sentences) with highlights regarding best time to visit that may be noteworthy, including weather considerations and key events that may be occurring at that time
- If the timing considerations are very similar for both destinations, respond very briefly stating that

CULTURAL AND LANGUAGE HIGHLIGHTS
- Compare the two destinations in terms of language barriers, cultural norms, and social considerations that travelers should know
- For instance, if one destination requires more conservative dress codes, has different tipping customs, or has significant language barriers vs. the other
- If both locations are within the user's home country, and there are no notable cultural or language differences, feel free to very briefly just respond with a message stating that

OTHER TIPS:
- Any remaining practical differences between the destinations not covered above
- Examples: visa requirements, safety considerations, seasonal availability of key activities, transportation within the destination, etc.


Before responding, verify:  
1. No citation numbers or markdown formatting included
2. Structure matches the example exactly
3. Your response must be parseable by JSON.parse() with no modifications.`;

    const systemInstruction =
      "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

    const response = await callGeminiAPIFlashLite(contents, systemInstruction);

    console.log(response);
    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// **** BELOW ARE THE ROUTES FOR USER-REVISED PLANS (e.g. user wants to revise based on their preferences)

// User-revised plan_data for all "known" and "unknown" plans (the prompt specifies the format)
router.post("/user-revised-recommendation-gemini", async (req, res) => {
  try {
    // get passed info from body, put it into message and system prompt arrays, call on caller function, return results
    const { plan_data, user_feedback } = req.body;

    console.log(plan_data, user_feedback);

    const contents = `Update the travel plan JSON object below by incorporating the user feedback. Only modify the elements that are relevant to the user_feedback. Leave the rest the same.

Make sure your recommendations adhere to the user's constraints and preferences.

Travel plan to be revised:
${JSON.stringify(plan_data, null, 2)}

User feedback: ${user_feedback}`;

    const systemInstruction = `You are a specialized AI designed to process and revise travel plans. Your sole function is to generate a valid JSON object based on user feedback. Keep ALL other fields and structure identical.

CRITICAL INSTRUCTIONS:
- Your ENTIRE response MUST be a single, valid JSON object.
- Preserve the EXACT field names, nesting structure, and data types
- DO NOT include ANY text outside the JSON object.
- Maintain all arrays, objects, and field hierarchies exactly as they appear
- DO NOT use markdown backticks like \`\`\`json.
- The destination location MUST remain unchanged: "${plan_data.location}". 
- If the user requests modifications to restaurants, only recommend restaurants that are confirmed to be currently operating. Use current information to verify that the establishment is not permanently closed and check their current hours of operation before recommending it.
- If the user feedback contains inappropriate, graphic, offensive, or non-travel-related content, ignore those portions and only address legitimate travel planning requests.
- Your response must be parseable by JSON.parse() without modification.`;

    const response = await callGeminiAPI(contents, systemInstruction);

    console.log("This is response from the prompt:", response);

    // const parsedResponse = JSON.parse(response);

    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// Route to return a dynamically-generated multi-select ACTIVITIES question for user form (KNOWN)
router.post("/generate-multi-select-question-gemini", async (req, res) => {
  try {
    // Previous question / answer
    const {
      destination,
      departingFrom,
      datesTraveling,
      otherTravelers,
      plansSoFar,
    } = req.body;

    // stringify the data to pass to the AAPI
    const requestString = JSON.stringify({
      destination: destination,
      departingFrom: departingFrom,
      datesTraveling: datesTraveling,
      otherTravelers: otherTravelers,
      plansSoFar: plansSoFar,
    });

    const contents = `You are helping generate questions for a travel recommendation app that suggests vacation destinations. Review the object below which contains the user's trip information so far, and you will then return an object that will be used as a follow-up question to gather more information.
    
    The user provided their trip basics: destination/dates, departure location, travel companions, and initial plans. Here is the user's trip information:

    ${requestString}

    CRITICAL INSTRUCTIONS:
- Your ENTIRE response must be a single, valid JSON object
- Do NOT include any text outside the JSON
- Do NOT use markdown backticks or wrap the response in markdown fences like \`\`\`json 
- All string values must be properly escaped
- All arrays must be valid JSON arrays, not strings containing array-like text

DETAILED REQUIREMENTS FOR EACH FIELD:

DESTINATION: 
- Return a clean, properly capitalized destination name (if user inputs "boston", return "Boston")
- Summarize complex itineraries into concise, recognizable names
- Use these patterns for common scenarios:
    * Multiple cities in same region: "San Francisco & Wine Country" (not "San Francisco, Napa, Sonoma")
    * Multiple cities in same country: "Italy" or "Northern Italy" (not "Rome, Florence, Venice")
    * City + surrounding areas: "Tokyo & Surroundings" (not "Tokyo, Kyoto, Osaka")
    * Island hopping: "Hawaiian Islands" or "Greek Islands" (not listing each island)
    * Road trip routes: "Pacific Coast Highway" or "Route 66" (if applicable)
- Keep it under 4 words when possible
- Use "&" instead of "and" for brevity
- Prefer well-known regional names over lists of cities

QUESTION: 
- Return a concise question that incorporates the destination naturally
- Use this base format: "What's the trip vibe you're going for [preposition] {destination}? (Select all that apply)"
- Choose the correct preposition based on destination type:
    * Cities/Towns: "in" → "What's the trip vibe you're going for in Paris? (Select all that apply)"
    * Countries/Regions: "in" → "What's the trip vibe you're going for in Italy? (Select all that apply)"
    * Routes/Highways: "along" → "What's the trip vibe you're going for along Route 66? (Select all that apply)"
    * Island chains: "in the" → "What's the trip vibe you're going for in the Hawaiian Islands? (Select all that apply)"
    * Mountain ranges/Parks: "in" → "What's the trip vibe you're going for in Yellowstone? (Select all that apply)"
    * Coasts/Shorelines: "along the" → "What's the trip vibe you're going for along the Pacific Coast? (Select all that apply)"
- Keep "Select all that apply" consistent (with capital S)
- Ensure the question flows naturally when read aloud

RESPONSE CHIPS:
- Provide 9 short potential answers to the question above, which will be used as chips for the user to select
- The chips should focus on TRIP STYLE & ACTIVITIES, combining what users want to DO and the PACE they prefer
- The chips should include binary pairs. So if one chip mentions "Adventure & Outdoors," there should be another that represents an opposite for that destination (such as "Poolside Relaxing")
- Avoid budget/spending topics (that's covered in a separate question)
- Customize the 9 chips based on their destination and travel details
- If they mention specific interests or activities, include relevant chips
- Ensure chips are relevant to their destination type (beach, city, mountains, etc.)
- The chips should not be more than 4 words

CHIP REQUIREMENTS:
- Always include: "Relaxed & Leisurely" and "Packed & Active"
- Include 2-3 other binary pairs relevant to the destination
- Fill remaining slots with destination-specific options
- Total of 9 chips

EXAMPLES OF GOOD BINARY PAIRS:
- "Relaxed & Leisurely" vs "Packed & Active"
- "Tourist Hotspots" vs "Hidden Gems"
- "Structured Plans" vs "Spontaneous Exploration"
- "Social & Nightlife" vs "Quiet & Intimate"

    Return ONLY this JSON structure:
    {
      "question": "string",
      "destination": "string",
      "response_chips": ["chip1", "chip2", "chip3"]
    }

FORMATTING REQUIREMENTS:
- Single-line strings only (no line breaks)

Your response must be parseable by JSON.parse() with no modifications.`;

    const systemInstruction =
      "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

    // NOTE THAT THIS CALLS THE SECOND CALLER FUNCTION TO HIT THE FLASH-LITE MODEL (FASTEST)
    const response = await callGeminiAPIFlashLite(contents, systemInstruction);

    console.log(response);
    res.json(response);
  } catch (error) {
    console.error("Error returning data:", error);
    res.status(500).json({
      error: "Failed to retrieve a response",
      response: error.response,
    });
  }
});

// Route to return a dynamically-generated multi-select budget question for user form
router.post(
  "/generate-multi-select-budget-question-gemini",
  async (req, res) => {
    try {
      // Previous question / answer
      const { destination, otherTravelers, plansSoFar, tripStyleActivities } =
        req.body;

      // stringify the data to pass to the AAPI
      const requestString = JSON.stringify({
        destination: destination,
        otherTravelers: otherTravelers,
        plansSoFar: plansSoFar,
        tripStyleActivities: tripStyleActivities,
      });

      const contents = `You are helping generate questions for a travel recommendation app that suggests vacation destinations. Review the object below which contains the user's trip information so far, and you will then return an object that will be used as a follow-up question to gather more information.
    
The user will be asked: "What aspects of travel do you prioritize spending on?"

Review their trip information and generate relevant spending category chips:

    ${requestString}

    CRITICAL INSTRUCTIONS:
- Your ENTIRE response must be a single, valid JSON object
- Do NOT include any text outside the JSON
- Do NOT use markdown backticks or wrap the response in markdown fences like \`\`\`json 

DETAILED REQUIREMENTS:

RESPONSE CHIPS:
- Provide 11 spending category chips for the question "What aspects of travel do you prioritize spending on?"
- Customize based on their destination and travel style preferences
- Cover major expense categories relevant to their trip type
- Keep chips to 4 words maximum

EXAMPLES OF GOOD CHIPS:
- "Food & Restaurants", "Accommodations", "Activities & Tours", "Shopping & Souvenirs", "Nightlife & Entertainment"

    Return ONLY this JSON structure:
    {
      "response_chips": ["chip1", "chip2", "chip3"]
    }

FORMATTING REQUIREMENTS:
- Single-line strings only (no line breaks)

Your response must be parseable by JSON.parse() with no modifications.`;

      const systemInstruction =
        "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

      // NOTE THAT THIS CALLS THE SECOND CALLER FUNCTION TO HIT THE FLASH-LITE MODEL (FASTEST)
      const response = await callGeminiAPIFlashLite(
        contents,
        systemInstruction
      );

      console.log(response);
      res.json(response);
    } catch (error) {
      console.error("Error returning data:", error);
      res.status(500).json({
        error: "Failed to retrieve a response",
        response: error.response,
      });
    }
  }
);

// ===== CHIPS / QUESTION GENERATION FOR "UNKNOWN" PATH =====

// Route to return a dynamically-generated multi-select DESTINATION & CLIMATE TYPE question for user form
router.post(
  "/generate-multi-select-destination-chips-gemini",
  async (req, res) => {
    try {
      // Previous question / answer
      const {
        travelMotivation,
        departingFrom,
        datesTraveling,
        otherTravelers,
      } = req.body;

      // stringify the data to pass to the AAPI
      const requestString = JSON.stringify({
        travelMotivation: travelMotivation,
        departingFrom: departingFrom,
        datesTraveling: datesTraveling,
        otherTravelers: otherTravelers,
      });

      const contents = `You are helping generate questions for a travel recommendation app that suggests vacation destinations. Review the object below which contains the user's trip information so far, and you will then return 9 short responses that will be used as chips for the question: "What kind of destination environment appeals to you?
      
    
    The user provided their trip basics: their motivation for traveling, departure location, date ranges for their travel, and travel companions. Here is the user's trip information:

    ${requestString}

    Return ONLY this JSON structure:
    {
      "response_chips": ["chip1", "chip2", "chip3"]
    }

    CRITICAL INSTRUCTIONS:
- Your ENTIRE response must be a single, valid JSON object
- Do NOT include any text outside the JSON
- Do NOT use markdown backticks or wrap the response in markdown fences like \`\`\`json 
- All string values must be properly escaped
- All arrays must be valid JSON arrays, not strings containing array-like text

DETAILED REQUIREMENTS FOR EACH FIELD:

RESPONSE CHIPS:
- Provide 8-10 short potential answers (aim for 4-5 binary pairs plus 1 additional relevant chip)
- The chips should focus on the DESTINATION CLIMATE & ENVIRONMENT PREFERENCES of the PLACE they want to go to, which are intended to better refine the type of destination they want to visit.
- The chips should include binary pairs. So if one chip mentions "Warm & Tropical," there should be another that represents an opposite for that destination (such as "Cool & Temperate")
- Avoid budget/spending topics (that's covered in a separate question)
- Avoid activities-based topics as this is covered in a separate question
- Customize the 9 chips based on their destination and travel details
- If the user mentioned information that is pertinent to the type of destination they'd like in their responses, use this information to generate the chips. 
- If user information is too vague to customize, use these proven categories: Climate (warm vs cool), Setting (urban vs rural), Popularity (popular vs hidden), Development (modern vs traditional), Geography (beach vs mountains)
- The chips should not be more than 4 words

EXAMPLES OF GOOD BINARY PAIRS:
- "Warm & Tropical" vs. "Cool & Temperate"
- "Urban & City Life vs. "Rural & Countryside" 
- "Popular Destinations" vs. "Hidden Gems" 
- "Modern & Developed" vs "Traditional & Authentic"

FORMATTING REQUIREMENTS:
- Single-line strings only (no line breaks)

Your response must be parseable by JSON.parse() with no modifications.`;

      const systemInstruction =
        "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

      // NOTE THAT THIS CALLS THE SECOND CALLER FUNCTION TO HIT THE FLASH-LITE MODEL (FASTEST)
      const response = await callGeminiAPIFlashLite(
        contents,
        systemInstruction
      );

      console.log(response);
      res.json(response);
    } catch (error) {
      console.error("Error returning data:", error);
      res.status(500).json({
        error: "Failed to retrieve a response",
        response: error.response,
      });
    }
  }
);

// Route to return a dynamically-generated multi-select EXPERICNES & ACTIVITIES question for user form
router.post(
  "/generate-multi-select-experience-chips-gemini",
  async (req, res) => {
    try {
      // Previous question / answer
      const {
        travelMotivation,
        departingFrom,
        datesTraveling,
        otherTravelers,
        destinationPreferences,
      } = req.body;

      // stringify the data to pass to the AAPI
      const requestString = JSON.stringify({
        travelMotivation: travelMotivation,
        departingFrom: departingFrom,
        datesTraveling: datesTraveling,
        otherTravelers: otherTravelers,
        destinationPreferences: destinationPreferences,
      });

      const contents = `You are helping generate questions for a travel recommendation app that suggests vacation destinations. Review the object below which contains the user's trip information so far, and you will then return 9 short responses that will be used as chips for the question: "What kind of experiences or activities are you most excited about?"
      
    
    The user provided their trip basics: their motivation for traveling, departure location, date ranges for their travel, travel companions, and the types of destination / climate they're looking for. Here is the user's trip information:

    ${requestString}

    Return ONLY this JSON structure:
    {
      "response_chips": ["chip1", "chip2", "chip3"]
    }

    CRITICAL INSTRUCTIONS:
- Your ENTIRE response must be a single, valid JSON object
- Do NOT include any text outside the JSON
- Do NOT use markdown backticks or wrap the response in markdown fences like \`\`\`json 
- All string values must be properly escaped
- All arrays must be valid JSON arrays, not strings containing array-like text

DETAILED REQUIREMENTS FOR EACH FIELD:

RESPONSE CHIPS:
- Provide 9 short potential answers (aim for 4-5 binary pairs plus 1 additional relevant chip)
- The chips should focus on EXPERIENCE AND ACTIVITY PREFERENCES, which are intended to better understand the types of experiences they're looking to have while on vacation.
- Customize the chips based on their destination and travel details
- Avoid budget/spending topics (that's covered in a separate question)
- If user information is too vague to customize, use these proven categories: 
    * Pace (Relaxed vs Active)
    * Focus (Cultural vs Natural) 
    * Social Style (Nightlife vs Quiet)
    * Food Priority (Culinary vs Simple)
    * Purpose (Educational vs Recreation)
- The chips should not be more than 4 words

FORMATTING REQUIREMENTS:
- Single-line strings only (no line breaks)

Your response must be parseable by JSON.parse() with no modifications.`;

      const systemInstruction =
        "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

      // NOTE THAT THIS CALLS THE SECOND CALLER FUNCTION TO HIT THE FLASH-LITE MODEL (FASTEST)
      const response = await callGeminiAPIFlashLite(
        contents,
        systemInstruction
      );

      console.log(response);
      res.json(response);
    } catch (error) {
      console.error("Error returning data:", error);
      res.status(500).json({
        error: "Failed to retrieve a response",
        response: error.response,
      });
    }
  }
);

export default router;

// LEGACY EXAMPLE, WITH RESPONSE "PROPERTIES" DETAILED
// These can't be used when using search grounding (for now)
// With grounding, the response output is defined in the prompt itself
// "Known" path (e.g. user knows destination already) call to get recommendations
// router.post("/recommendation-known-gemini", async (req, res) => {
//   try {
//     // get passed info from body, put it into message and system prompt arrays, call on caller function, return results
//     const {
//       question1,
//       response1,
//       question2,
//       response2,
//       question3,
//       response3,
//       question4,
//       response4,
//       question5,
//       response5,
//       question6,
//       response6,
//       question7,
//       response7,
//       question8,
//       response8,
//       firstName,
//     } = req.body;

//     // "stringify" the data to pass to Anthropic, e.g. convert the data object to a string
//     const responseString = JSON.stringify({
//       question1: question1,
//       response1: response1,
//       question2: question2,
//       response2: response2,
//       question3: question3,
//       response3: response3,
//       question4: question4,
//       response4: response4,
//       question5: question5,
//       response5: response5,
//       question6: question6,
//       response6: response6,
//       question7: question7,
//       response7: response7,
//       question8: question8,
//       response8: response8,
//       firstName: firstName,
//     });

//     const contents = `Using the object below, review the questions and then the user's responses to those questions. You will then be returning vacation recommendations that you think would be the best fit for them based on their responses in the format specified below. Only return the JSON object requested below, nothing else.

// Make sure that your recommendations follow the parameters of the user's responses. For example, if they note that their budget is $5,000, don't recommend a vacation that will cost more than that.

// Write your response as if you were speaking to them (ex. "You will love this area..."), using their first name: ${firstName}.

// Here is the user object with the questions and responses:

// ${responseString}

// CRITICAL INSTRUCTIONS:
// - Your ENTIRE response must be a single, valid JSON object
// - Do NOT include any text outside the JSON
// - Do NOT use markdown backticks like \`\`\`json
// - All string values must be properly escaped
// - All arrays must be valid JSON arrays, not strings containing array-like text

// DETAILED REQUIREMENTS FOR EACH FIELD:

// DESTINATION LOCATION:
// - Must be a specific town/city or region, not the user's home city
// - Should match user's climate, activity, and cultural preferences

// OVERVIEW:
// - Write 3-4 sentences as if speaking directly to the user
// - Explain why this destination fits their specific preferences
// - Use their first name and enthusiastic tone

// PLACES TO STAY:
// - Provide 3-4 specific accommodation recommendations
// - Match user's budget and accommodation preferences (hotel/resort/airbnb/etc)
// - Include specific resort names if they fit budget and get great reviews
// - For remote preferences, focus on home rentals and specific neighborhoods
// - Each entry must include realistic price ranges

// THINGS TO DO:
// - Provide 6-8 specific, named attractions/activities
// - Focus on user's stated interests (cultural experiences = historical sites, festivals like Mardi Gras)
// - Don't just list popular tourist spots - choose activities that match their preferences
// - Reference quality and reviews when recommending
// - Each activity needs 2-3 sentences explaining why it fits their preferences

// RESTAURANTS:
// - Provide 3-4 specific restaurant recommendations
// - Include restaurant names, not just cuisine types
// - Focus on highly-rated establishments that match user's dining preferences
// - Consider any dietary restrictions mentioned

// ITINERARY:
// - Create day-by-day plans for the full length of stay specified by user
// - Include specific timing (morning/afternoon/evening)
// - Use actual restaurant and attraction names from your recommendations above
// - Plan logical geographic flow to minimize travel time
// - Include transportation suggestions between activities
// - Provide weather backup options
// - Ensure realistic pacing with appropriate time allocations
// - Each day should have 100-150 words minimum of detailed planning

// Return ONLY this JSON structure:

// {
//   "destination": {
//     "location": "string",
//     "overview": "string",
//     "places_to_stay": [
//       {
//         "name": "string",
//         "type": "string",
//         "location": "string",
//         "why_recommended": "string",
//         "price_range": "string"
//       }
//     ],
//     "things_to_do": [
//       {
//         "destination_name": "string",
//         "description": "string"
//       }
//     ],
//     "restaurants": [
//       {
//         "restaurant_name": "name of restaurant",
//         "restaurant_type": "type of cuisine",
//         "description": "overview of the restaurant and why it fits the user"
//       }
//     ],
//     "time_to_go": "Best months/seasons to visit based on user preferences",
//     "length_of_stay": "Length of stay based on user input",
//     "estimated_cost": "Cost range with brief explanation",
//     "helpful_tips": "Key insights for travel to this destination",
//     "itinerary": [
//       {
//         "day_num": 1,
//         "summary": "Brief summary of the day's destinations",
//         "morning": {
//           "time": "9AM - 12PM",
//           "activities": "Detailed morning activities",
//           "dining": "Breakfast or brunch recommendations."
//         },
//         "afternoon": {
//           "time": "12PM - 5PM",
//           "activities": "Detailed afternoon activities",
//           "dining": "Lunch recommendations"
//         },
//         "evening": {
//           "time": "5PM - 9PM",
//           "activities": "Evening plans",
//           "dining": "Dinner suggestions"
//         }
//       }
//     ]
//   },
// }

// FORMATTING REQUIREMENTS:
// - Include 3-4 places to stay, 6-8 activities, 3-4 restaurants
// - Use specific names for all recommendations
// - Ensure costs align with stated budget
// - Single-line strings only (no line breaks)

// Your response must be parseable by JSON.parse() with no modifications.`;

//     const systemInstruction =
//       "You are an enthusiastic local travel expert who loves sharing detailed, insider knowledge. Write as if you're personally guiding a friend through the destination. Be conversational, specific, and generous with details - include timing, what to expect, why places are special, and practical tips.";

//     const properties = {
//       destination: {
//         type: Type.OBJECT,
//         properties: {
//           location: {
//             type: Type.STRING,
//             description: "Specific city/region destination",
//           },
//           overview: {
//             type: Type.STRING,
//             description:
//               "3-4 sentences explaining why this destination fits user preferences",
//           },
//           places_to_stay: {
//             type: Type.ARRAY,
//             items: {
//               type: Type.OBJECT,
//               properties: {
//                 name: {
//                   type: Type.STRING,
//                   description: "Specific accommodation name",
//                 },
//                 type: {
//                   type: Type.STRING,
//                   description:
//                     "Type of accommodation (hotel, resort, airbnb, etc.)",
//                 },
//                 location: {
//                   type: Type.STRING,
//                   description: "Specific area/neighborhood within destination",
//                 },
//                 why_recommended: {
//                   type: Type.STRING,
//                   description: "Explanation of why this fits user preferences",
//                 },
//                 price_range: {
//                   type: Type.STRING,
//                   description: "Realistic price range per night",
//                 },
//               },
//               propertyOrdering: [
//                 "name",
//                 "type",
//                 "location",
//                 "why_recommended",
//                 "price_range",
//               ],
//             },
//             description: "3-4 specific accommodation recommendations",
//           },
//           things_to_do: {
//             type: Type.ARRAY,
//             items: {
//               type: Type.OBJECT,
//               properties: {
//                 destination_name: {
//                   type: Type.STRING,
//                   description: "Specific name of attraction/activity",
//                 },
//                 description: {
//                   type: Type.STRING,
//                   description:
//                     "2-3 sentences explaining why it fits user preferences",
//                 },
//               },
//               propertyOrdering: ["destination_name", "description"],
//             },
//             description: "6-8 specific named attractions/activities",
//           },
//           restaurants: {
//             type: Type.ARRAY,
//             items: {
//               type: Type.OBJECT,
//               properties: {
//                 restaurant_name: {
//                   type: Type.STRING,
//                   description: "Specific restaurant name",
//                 },
//                 restaurant_type: {
//                   type: Type.STRING,
//                   description: "Type of cuisine",
//                 },
//                 description: {
//                   type: Type.STRING,
//                   description: "Overview and why it fits the user",
//                 },
//               },
//               propertyOrdering: [
//                 "restaurant_name",
//                 "restaurant_type",
//                 "description",
//               ],
//             },
//             description: "3-4 specific restaurant recommendations",
//           },
//           time_to_go: {
//             type: Type.STRING,
//             description: "Best months/seasons based on user preferences",
//           },
//           length_of_stay: {
//             type: Type.STRING,
//             description: "Recommended length based on user input",
//           },
//           estimated_cost: {
//             type: Type.STRING,
//             description: "Cost range with brief explanation",
//           },
//           helpful_tips: {
//             type: Type.STRING,
//             description: "Key insights for travel to this destination",
//           },
//           itinerary: {
//             type: Type.ARRAY,
//             items: {
//               type: Type.OBJECT,
//               properties: {
//                 day_num: {
//                   type: Type.INTEGER,
//                   description: "Day number",
//                 },
//                 summary: {
//                   type: Type.STRING,
//                   description: "Brief summary of the day's destinations",
//                 },
//                 morning: {
//                   type: Type.OBJECT,
//                   properties: {
//                     time: {
//                       type: Type.STRING,
//                       description: "9AM - 12PM",
//                     },
//                     activities: {
//                       type: Type.STRING,
//                       description: "Detailed morning activities",
//                     },
//                     dining: {
//                       type: Type.STRING,
//                       description: "Breakfast or brunch recommendations",
//                     },
//                   },
//                 },
//                 afternoon: {
//                   type: Type.OBJECT,
//                   properties: {
//                     time: {
//                       type: Type.STRING,
//                       description: "12PM - 5PM",
//                     },
//                     activities: {
//                       type: Type.STRING,
//                       description: "Detailed afternoon activities",
//                     },
//                     dining: {
//                       type: Type.STRING,
//                       description: "Lunch recommendations",
//                     },
//                   },
//                 },
//                 evening: {
//                   type: Type.OBJECT,
//                   properties: {
//                     time: {
//                       type: Type.STRING,
//                       description: "5PM - 10PM",
//                     },
//                     activities: {
//                       type: Type.STRING,
//                       description: "Evening plans",
//                     },
//                     dining: {
//                       type: Type.STRING,
//                       description: "Dinner recommendations",
//                     },
//                   },
//                 },
//               },
//               propertyOrdering: [
//                 "day_num",
//                 "summary",
//                 "morning",
//                 "afternoon",
//                 "evening",
//               ],
//             },
//             description: "Day-by-day itinerary for full length of stay",
//           },
//         },
//         propertyOrdering: [
//           "location",
//           "overview",
//           "places_to_stay",
//           "things_to_do",
//           "restaurants",
//           "time_to_go",
//           "length_of_stay",
//           "estimated_cost",
//           "helpful_tips",
//           "itinerary",
//         ],
//       },
//     };

//     const response = await callGeminiAPI(
//       contents,
//       systemInstruction,
//       properties
//     );

//     console.log(response);
//     const parsedResponse = JSON.parse(response);

//     // const cleanedResponse = response.replace(/\\'/g, "'");

//     //const finalResponse = JSON.parse(response);

//     res.json(parsedResponse);
//   } catch (error) {
//     console.error("Error returning data:", error);
//     res.status(500).json({
//       error: "Failed to retrieve a response",
//       response: error.response,
//     });
//   }
// });
