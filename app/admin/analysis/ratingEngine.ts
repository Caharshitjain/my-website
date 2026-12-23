
export const ratingWeights = {
  financial: 25,
  valuation: 25,
  demand: 20,
  gmp: 15,
  growth: 10,
  governance: 5,
};

export type RatingInputs = {
  financial: number | null;
  valuation: number | null;
  demand: number | null;
  gmp: number | null;
  growth: number | null;
  governance: number | null;
};

export function getRating(score: number) {

  if (!Number.isFinite(score) || score < 0 || score > 100)
    return "Invalid Score";

  if (score >= 90) return "AA+";
  if (score >= 80) return "AA";
  if (score >= 70) return "A";
  if (score >= 60) return "BB+";
  if (score >= 50) return "BB";
  if (score >= 40) return "B";

  return "C";
}

export function calculateRating(inputs: RatingInputs) {

  let totalScore = 0;
  let completedWeight = 0;

  const categories = Object.keys(
    ratingWeights
  ) as (keyof RatingInputs)[];

  for (const category of categories) {

    const score = inputs[category];
    const weight = ratingWeights[category];

    if (
      score === null ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 100
    ) {
      continue;
    }

    totalScore += (score / 100) * weight;
    completedWeight += weight;
  }

  if (completedWeight !== 100) {
    return {
      score: null,
      rating: null,
      completeness: completedWeight,
    };
  }

  const finalScore = Number(totalScore.toFixed(2));

  return {
    score: finalScore,
    rating: getRating(finalScore),
    completeness: 100,
  };
}
