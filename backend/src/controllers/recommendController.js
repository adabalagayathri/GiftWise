
const gifts = require("../data/gifts");

// Normalize text to avoid mismatches in spaces, capitalization and dashes.
const normalize = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

const recommendGifts = (req, res) => {
  try {
    const {
      occasion,
      relationship,
      ageGroup,
      interests,
      budget,
    } = req.body || {};

    // Validate required preferences.
    if (
      !occasion ||
      !relationship ||
      !ageGroup ||
      !Array.isArray(interests) ||
      interests.length === 0 ||
      !interests.every(
        (interest) =>
          typeof interest === "string" && interest.trim().length > 0
      ) ||
      budget === undefined ||
      budget === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all preferences, including at least one valid interest.",
      });
    }

    const maximumBudget = Number(budget);

    if (!Number.isFinite(maximumBudget) || maximumBudget <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid budget.",
      });
    }

    // Normalize preferences and remove duplicate interests.
    const selectedInterests = [
      ...new Set(interests.map(normalize)),
    ];

    const selectedAge = normalize(ageGroup);
    const selectedRelationship = normalize(relationship);
    const selectedOccasion = normalize(occasion);

    // Filter gifts by budget, age group and at least one interest.
    const eligibleGifts = gifts.filter((gift) => {
      const withinBudget = gift.price <= maximumBudget;

      const matchesAge = gift.ageGroups.some(
        (age) => normalize(age) === selectedAge
      );

      const matchesInterest = gift.interests.some(
        (interest) => selectedInterests.includes(normalize(interest))
      );

      return withinBudget && matchesAge && matchesInterest;
    });

    // Calculate personalized recommendation scores.
    const rankedGifts = eligibleGifts.map((gift) => {
      const matchedInterests = gift.interests.filter(
        (interest) => selectedInterests.includes(normalize(interest))
      );

      // Interest matching: maximum 60 points.
      const interestScore =
        (matchedInterests.length / selectedInterests.length) * 60;

      // Relationship matching: 20 points.
      const relationshipScore = gift.relationships.some(
        (item) => normalize(item) === selectedRelationship
      ) ? 20 : 0;

      // Occasion matching: 20 points.
      const occasionScore = gift.occasions.some(
        (item) => normalize(item) === selectedOccasion
      ) ? 20 : 0;

      const matchScore = Math.round(
        interestScore + relationshipScore + occasionScore
      );

      return {
        ...gift,
        matchedInterests,
        matchScore,
      };
    });

    // Highest match first; cheaper gift wins in a tie.
    rankedGifts.sort(
      (a, b) =>
        b.matchScore - a.matchScore || a.price - b.price
    );

    // Return a maximum of five recommendations.
    const recommendations = rankedGifts.slice(0, 5);

    return res.status(200).json({
      success: true,
      count: recommendations.length,
      message:
        recommendations.length > 0
          ? "Personalized recommendations generated successfully"
          : "No matching gifts found. Try changing your preferences.",
      data: recommendations,
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate recommendations",
    });
  }
};

module.exports = { recommendGifts };
