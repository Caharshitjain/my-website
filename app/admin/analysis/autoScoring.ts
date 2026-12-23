
export function calculateAutoScores(
  values: Record<string, string>
) {

  function num(key: string) {

    const value = values[key];

    if (!value || !value.trim()) return NaN;

    return Number(value);
  }

  function ratio(
    a: number,
    b: number,
    multiplier = 1
  ) {

    if (
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      b <= 0
    ) {
      return NaN;
    }

    return (a / b) * multiplier;
  }

  function cagr(first: number, last: number) {

    if (
      !Number.isFinite(first) ||
      !Number.isFinite(last) ||
      first <= 0 ||
      last <= 0
    ) {
      return NaN;
    }

    return (
      Math.pow(last / first, 0.5) - 1
    ) * 100;
  }

  function higherScore(
    value: number,
    levels: number[]
  ): number | null {

    if (!Number.isFinite(value)) return null;

    const scores = [100, 85, 70, 55, 40];

    for (let i = 0; i < levels.length; i++) {

      if (value >= levels[i]) {
        return scores[i];
      }

    }

    return 20;
  }

  function lowerScore(
    value: number,
    levels: number[]
  ): number | null {

    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      return null;
    }

    const scores = [100, 85, 70, 55, 40];

    for (let i = 0; i < levels.length; i++) {

      if (value <= levels[i]) {
        return scores[i];
      }

    }

    return 20;
  }

  function weightedScore(
    items: {
      score: number | null;
      weight: number;
    }[]
  ): number | null {

    if (items.some(item => item.score === null)) {
      return null;
    }

    const total = items.reduce(
      (sum, item) =>
        sum + (item.score ?? 0) * item.weight,
      0
    );

    const weight = items.reduce(
      (sum, item) => sum + item.weight,
      0
    );

    return Number((total / weight).toFixed(2));
  }

  // FINANCIAL METRICS

  const revenue = num("revenue3");
  const pat = num("pat3");

  const roe = ratio(
    pat,
    num("averageEquity"),
    100
  );

  const roce = ratio(
    num("ebit"),
    num("capital"),
    100
  );

  const debtEquity = ratio(
    num("debt"),
    num("equity")
  );

  const netMargin = ratio(
    pat,
    revenue,
    100
  );

  // 1. FINANCIAL STRENGTH

  const financial = weightedScore([

    {
      score: higherScore(
        roe,
        [25, 20, 15, 10, 5]
      ),
      weight: 30,
    },

    {
      score: higherScore(
        roce,
        [30, 25, 18, 12, 6]
      ),
      weight: 30,
    },

    {
      score: lowerScore(
        debtEquity,
        [0.25, 0.5, 1, 1.5, 2]
      ),
      weight: 25,
    },

    {
      score: higherScore(
        netMargin,
        [20, 15, 10, 5, 2]
      ),
      weight: 15,
    },

  ]);

  // 2. IPO VALUATION

  const price = num("price");

  const postPE = price > 0
    ? ratio(price, num("postEps"))
    : NaN;

  const valuationRatio = ratio(
    postPE,
    num("industryPE")
  );

  const valuation = lowerScore(
    valuationRatio,
    [0.70, 0.85, 1, 1.20, 1.50]
  );

  // 3. MARKET DEMAND

  function subscriptionScore(value: number) {

    if (value < 0) return null;

    return higherScore(
      value,
      [50, 25, 10, 3, 1]
    );
  }

  const demand = weightedScore([

    {
      score: subscriptionScore(num("qib")),
      weight: 50,
    },

    {
      score: subscriptionScore(num("nii")),
      weight: 30,
    },

    {
      score: subscriptionScore(num("retail")),
      weight: 20,
    },

  ]);

  // 4. GMP AND LISTING OUTLOOK

  const gmpPercentage = ratio(
    num("gmp"),
    price,
    100
  );

  const gmp = higherScore(
    gmpPercentage,
    [40, 25, 15, 5, 0]
  );

  // 5. BUSINESS GROWTH

  const revenueCAGR = cagr(
    num("revenue1"),
    revenue
  );

  const patCAGR = cagr(
    num("pat1"),
    pat
  );

  const growth = weightedScore([

    {
      score: higherScore(
        revenueCAGR,
        [35, 25, 15, 8, 0]
      ),
      weight: 50,
    },

    {
      score: higherScore(
        patCAGR,
        [40, 30, 20, 10, 0]
      ),
      weight: 50,
    },

  ]);

  // 6. MANAGEMENT AND GOVERNANCE

  // Requires manual or evidence-based AI review.

  const governance = null;

  // RETURN AUTOMATIC CATEGORY SCORES

  return {

    financial,
    valuation,
    demand,
    gmp,
    growth,
    governance,

  };
}
