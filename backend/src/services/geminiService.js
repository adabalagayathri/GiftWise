
const { GoogleGenAI } = require("@google/genai");

// ==========================================
// GEMINI CONFIGURATION
// ==========================================

const MODEL = "gemini-3.8-flash";

const CACHE_DURATION = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 100;

const responseCache = new Map();

// ==========================================
// AI GIFT DISCOVERY
// ==========================================

async function discoverGift(userPrompt, gifts) {
  const startTime = Date.now();

  try {
    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        "GEMINI_API_KEY is missing. Check your backend .env file."
      );
    }

    // Initialize Gemini
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Create cache key
    const cacheKey = userPrompt.trim().toLowerCase();

    // Check cache
    const cached = responseCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log("GiftWise: Returning cached AI response.");

      console.log(
        `Cached response time: ${Date.now() - startTime} ms`
      );

      return cached.result;
    }

    if (cached) {
      responseCache.delete(cacheKey);
    }

    // Prepare compact gift catalog
    const catalog = gifts.map((gift) => ({
      id: gift.id,
      name: gift.name,
      price: gift.price,
      category: gift.category,
      interests: gift.interests || [],
      ageGroups: gift.ageGroups || [],
      relationships: gift.relationships || [],
      occasions: gift.occasions || [],
    }));

    console.log("GiftWise: Sending request to Gemini...");

    // Gemini request
    const response = await ai.models.generateContent({
      model: MODEL,

      contents: `
You are GiftWise, an intelligent AI-powered gift discovery assistant.

Your task is to understand the user's gift requirements and recommend
suitable gifts ONLY from the supplied catalog.

USER REQUEST:
${userPrompt}

AVAILABLE GIFT CATALOG:
${JSON.stringify(catalog)}

STRICT RULES:

1. Recommend only gifts from the supplied catalog.
2. Never invent gift IDs, names, prices or product details.
3. Respect the user's budget strictly.
4. Respect explicitly mentioned recipient age groups.
5. Respect relationship suitability.
6. Respect occasion suitability.
7. Prioritize explicitly mentioned interests.
8. Never assume missing preferences.
9. Return fewer gifts if fewer suitable gifts exist.
10. Return an empty recommendations array if no gifts match.
11. Rank recommendations from most relevant to least relevant.
12. Give each recommendation a personalized reason.
13. Use exact catalog values for all extracted filters.
14. Return 3 to 5 gifts when enough suitable gifts exist.

FILTER EXTRACTION:

Extract these fields from the user's request:

- relationship: Exact catalog relationship or null.
- ageGroup: Exact catalog age group or null.
- occasion: Exact catalog occasion or null.
- budget: Maximum budget as a number or null.
- interests: Array of explicitly mentioned catalog interests.

Do not infer missing preferences.

IMPORTANT:
The filters must describe the user's request,
not the gifts you choose.

Return ONLY valid JSON using this structure:

{
  "understoodRequest": "Short summary of the request",
  "filters": {
    "relationship": "Father",
    "ageGroup": null,
    "occasion": "Birthday",
    "budget": 3000,
    "interests": ["Music"]
  },
  "recommendations": [
    {
      "id": 41,
      "reason": "A meaningful music gift suitable for the recipient."
    }
  ]
}
`,

      config: {
        responseMimeType: "application/json",
      },
    });

    // Extract response text
    const responseText = response.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    // Parse JSON
    let result;

    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Gemini JSON parsing failed:", responseText);

      throw new Error("Gemini returned invalid JSON.");
    }

    // Validate response structure
    if (
      !result ||
      !result.filters ||
      !Array.isArray(result.recommendations)
    ) {
      throw new Error("Gemini returned an invalid response structure.");
    }

    // Remove expired cache entries
    for (const [key, value] of responseCache.entries()) {
      if (Date.now() - value.timestamp >= CACHE_DURATION) {
        responseCache.delete(key);
      }
    }

    // Maintain cache size
    if (responseCache.size >= MAX_CACHE_SIZE) {
      const oldestKey = responseCache.keys().next().value;

      if (oldestKey !== undefined) {
        responseCache.delete(oldestKey);
      }
    }

    // Save successful response
    responseCache.set(cacheKey, {
      result,
      timestamp: Date.now(),
    });

    console.log("GiftWise: AI recommendations generated successfully.");

    console.log(
      `Gemini response time: ${Date.now() - startTime} ms`
    );

    return result;

  } catch (error) {
    console.error("Gemini Service Error:", error);

    throw error;
  }
}

module.exports = { discoverGift };
