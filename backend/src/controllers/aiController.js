
const gifts = require("../data/gifts");
const { discoverGift } = require("../services/geminiService");

const discoverGifts = async (req, res) => {
  try {
    const { prompt } = req.body || {};

    // Validate user prompt
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the gift you are looking for.",
      });
    }

    if (prompt.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Your request must be under 1000 characters.",
      });
    }

    // Get AI recommendations from Gemini
    const aiResult = await discoverGift(prompt.trim(), gifts);

    // Validate Gemini response
    if (
      !aiResult ||
      !Array.isArray(aiResult.recommendations) ||
      !aiResult.filters
    ) {
      throw new Error("Invalid response from Gemini.");
    }

    const filters = aiResult.filters;

    // Validate budget
    const budget =
      typeof filters.budget === "number" &&
      Number.isFinite(filters.budget) &&
      filters.budget >= 0
        ? filters.budget
        : null;

    // Validate recommendations against actual catalog
    const eligibleGifts = gifts.filter((gift) => {
      if (budget !== null && gift.price > budget) {
        return false;
      }

      if (
        filters.relationship &&
        !(gift.relationships || []).includes(filters.relationship)
      ) {
        return false;
      }

      if (
        filters.ageGroup &&
        !(gift.ageGroups || []).includes(filters.ageGroup)
      ) {
        return false;
      }

      if (
        filters.occasion &&
        !(gift.occasions || []).includes(filters.occasion)
      ) {
        return false;
      }

      if (
        Array.isArray(filters.interests) &&
        filters.interests.length > 0
      ) {
        const giftInterests = (gift.interests || []).map(
          (interest) => interest.toLowerCase().trim()
        );

        const hasMatchingInterest = filters.interests.some(
          (interest) =>
            typeof interest === "string" &&
            giftInterests.includes(interest.toLowerCase().trim())
        );

        if (!hasMatchingInterest) {
          return false;
        }
      }

      return true;
    });

    // Keep only recommendations that pass catalog validation
    const recommendations = aiResult.recommendations
      .slice(0, 5)
      .map((item) => {
        const gift = eligibleGifts.find(
          (gift) => gift.id === Number(item.id)
        );

        if (!gift) {
          return null;
        }

        return {
          ...gift,
          aiReason:
            typeof item.reason === "string"
              ? item.reason.slice(0, 300)
              : "This gift matches your request.",
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      count: recommendations.length,
      understoodRequest: aiResult.understoodRequest || "",
      message:
        recommendations.length > 0
          ? "AI-powered gift discovery completed successfully."
          : "No suitable gifts found. Try changing your preferences.",
      data: recommendations,
    });

  } catch (error) {
    console.error("AI Gift Discovery Error:", error);

    // Gemini daily quota exceeded
    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        errorCode: "AI_QUOTA_EXCEEDED",
        message:
          "Our AI gift discovery limit has been reached. Please try again later.",
      });
    }

    // Other AI errors
    return res.status(503).json({
      success: false,
      errorCode: "AI_SERVICE_UNAVAILABLE",
      message:
        "AI gift discovery is temporarily unavailable. Please try again later.",
    });
  }
};

module.exports = { discoverGifts };
