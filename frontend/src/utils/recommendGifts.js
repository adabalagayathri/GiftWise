
function recommendGifts(preferences, gifts) {
  const budget = Number(preferences.budget);
  const selectedInterests = preferences.interests || [];

  // Step 1: Strictly filter gifts by interest, age and budget
  const eligibleGifts = gifts.filter((gift) => {
    const matchesInterest = selectedInterests.some((interest) =>
      gift.interests.includes(interest)
    );

    const matchesAge = gift.ageGroups.includes(preferences.ageGroup);

    const withinBudget = gift.price <= budget;

    return matchesInterest && matchesAge && withinBudget;
  });

  // Step 2: Calculate match scores for eligible gifts
  const rankedGifts = eligibleGifts.map((gift) => {
    const matchedInterests = selectedInterests.filter((interest) =>
      gift.interests.includes(interest)
    );

    const interestScore =
      (matchedInterests.length / selectedInterests.length) * 60;

    const relationshipScore = gift.relationships.includes(
      preferences.relationship
    )
      ? 20
      : 0;

    const occasionScore = gift.occasions.includes(preferences.occasion)
      ? 20
      : 0;

    const matchScore = Math.round(
      interestScore + relationshipScore + occasionScore
    );

    return {
      ...gift,
      matchedInterests,
      matchScore,
    };
  });

  // Step 3: Sort by highest match score
  rankedGifts.sort((a, b) => b.matchScore - a.matchScore);

  // Step 4: Return the top 5 recommendations
  return rankedGifts.slice(0, 5);
}

export default recommendGifts;
