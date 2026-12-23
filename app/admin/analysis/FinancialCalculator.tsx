
"use client";

import { useState } from "react";
import { saveFinancials } from "./actions";
import { calculateRating } from "./ratingEngine";
import { calculateAutoScores } from "./autoScoring";

const fields = [
  { key: "revenue1", label: "Revenue - Oldest Year" },
  { key: "revenue2", label: "Revenue - Previous Year" },
  { key: "revenue3", label: "Revenue - Latest Year" },

  { key: "pat1", label: "PAT - Oldest Year" },
  { key: "pat2", label: "PAT - Previous Year" },
  { key: "pat3", label: "PAT - Latest Year" },

  { key: "ebitda", label: "Latest EBITDA" },
  { key: "ebit", label: "Latest EBIT" },

  { key: "debt", label: "Total Debt" },
  { key: "equity", label: "Closing Shareholders' Equity" },
  { key: "averageEquity", label: "Average Shareholders' Equity" },
  { key: "capital", label: "Average Capital Employed" },

  { key: "eps", label: "Pre-IPO EPS (₹)" },
  { key: "postEps", label: "Post-IPO EPS (₹)" },
  { key: "price", label: "Upper Price Band (₹)" },
  { key: "industryPE", label: "Peer P/E Ratio" },

  { key: "gmp", label: "GMP (₹)" },

  { key: "qib", label: "QIB Subscription (x)" },
  { key: "nii", label: "NII Subscription (x)" },
  { key: "retail", label: "Retail Subscription (x)" },
];

const ratingCategories = [
  { key: "financial", label: "Financial Strength (25%)" },
  { key: "valuation", label: "IPO Valuation (25%)" },
  { key: "demand", label: "Market Demand (20%)" },
  { key: "gmp", label: "GMP & Listing Outlook (15%)" },
  { key: "growth", label: "Business Growth (10%)" },
  { key: "governance", label: "Management & Governance (5%)" },
];

const ratingGrades = [
  "AA+", "AA", "A", "BB+", "BB", "B", "C",
];

export default function FinancialCalculator({
  ipoId,
  initialValues,
}: {
  ipoId: string;
  initialValues: Record<string, string>;
}) {

  // FINANCIAL DATA STATE

  const [values, setValues] = useState<
    Record<string, string>
  >(initialValues);

  // RATING STATE

  const [ratingScores, setRatingScores] = useState<
    Record<string, string>
  >({
    financial: initialValues.score_financial || "",
    valuation: initialValues.score_valuation || "",
    demand: initialValues.score_demand || "",
    gmp: initialValues.score_gmp || "",
    growth: initialValues.score_growth || "",
    governance: initialValues.score_governance || "",
  });

  const [expertRating, setExpertRating] = useState(
    initialValues.expert_rating || ""
  );

  const [expertRemarks, setExpertRemarks] = useState(
    initialValues.expert_remarks || ""
  );

  const [autoMessage, setAutoMessage] = useState("");

  const [needsReview, setNeedsReview] = useState(false);

  // GENERATE AUTOMATIC SCORES

  function generateAutoScores() {

    if (!window.confirm(
      "Replace the five financial and market category scores with automatic suggestions?"
    )) {
      return;
    }

    const automatic = calculateAutoScores(values);

    setRatingScores((previous) => ({
      ...previous,

      financial: automatic.financial === null
        ? ""
        : String(automatic.financial),

      valuation: automatic.valuation === null
        ? ""
        : String(automatic.valuation),

      demand: automatic.demand === null
        ? ""
        : String(automatic.demand),

      gmp: automatic.gmp === null
        ? ""
        : String(automatic.gmp),

      growth: automatic.growth === null
        ? ""
        : String(automatic.growth),

      governance: previous.governance || "",
    }));

    const available = [
      automatic.financial,
      automatic.valuation,
      automatic.demand,
      automatic.gmp,
      automatic.growth,
    ].filter(score => score !== null).length;

    setAutoMessage(
      `${available} of 5 automatic category scores generated. ` +
      "Review the suggested scores and assess management and governance manually."
    );

    setNeedsReview(true);
  }

  // FINANCIAL CALCULATIONS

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

    return Number.isFinite(a) &&
      Number.isFinite(b) &&
      b > 0
      ? (a / b) * multiplier
      : NaN;
  }

  function growth(
    current: number,
    previous: number
  ) {

    return (ratio(current, previous) - 1) * 100;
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

  function format(
    value: number,
    suffix = ""
  ) {

    return Number.isFinite(value)
      ? value.toFixed(2) + suffix
      : "N/A";
  }

  // FINANCIAL VALUES

  const revenue = num("revenue3");
  const pat = num("pat3");
  const price = num("price");
  const eps = num("eps");
  const postEps = num("postEps");
  const gmp = num("gmp");

  const prePE = price > 0
    ? ratio(price, eps)
    : NaN;

  const postPE = price > 0
    ? ratio(price, postEps)
    : NaN;

  // FINANCIAL RATIOS

  const results = [

    {
      label: "Revenue CAGR",
      value: format(
        cagr(num("revenue1"), revenue), "%"
      ),
    },

    {
      label: "PAT CAGR",
      value: format(
        cagr(num("pat1"), pat), "%"
      ),
    },

    {
      label: "Latest Revenue Growth",
      value: format(
        growth(revenue, num("revenue2")), "%"
      ),
    },

    {
      label: "Latest PAT Growth",
      value: format(
        growth(pat, num("pat2")), "%"
      ),
    },

    {
      label: "EBITDA Margin",
      value: format(
        ratio(num("ebitda"), revenue, 100), "%"
      ),
    },

    {
      label: "Net Profit Margin",
      value: format(
        ratio(pat, revenue, 100), "%"
      ),
    },

    {
      label: "Debt Equity Ratio",
      value: format(
        ratio(num("debt"), num("equity")), "x"
      ),
    },

    {
      label: "Return on Equity (ROE)",
      value: format(
        ratio(pat, num("averageEquity"), 100), "%"
      ),
    },

    {
      label: "Return on Capital Employed (ROCE)",
      value: format(
        ratio(num("ebit"), num("capital"), 100), "%"
      ),
    },

    {
      label: "Pre-IPO P/E Ratio",
      value: format(prePE, "x"),
    },

    {
      label: "Post-IPO P/E Ratio",
      value: format(postPE, "x"),
    },

    {
      label: "Post-IPO Valuation Premium / Discount",
      value: format(
        (ratio(postPE, num("industryPE")) - 1) * 100,
        "%"
      ),
    },

    {
      label: "GMP Percentage",
      value: format(
        ratio(gmp, price, 100), "%"
      ),
    },

    {
      label: "GMP-Implied Listing Price",
      value:
        price > 0 && Number.isFinite(gmp)
          ? "₹" + format(price + gmp)
          : "N/A",
    },

  ];

  // RATING CALCULATIONS

  function ratingNumber(key: string) {

    const value = ratingScores[key];

    if (!value || !value.trim()) return null;

    const score = Number(value);

    return Number.isFinite(score) &&
      score >= 0 &&
      score <= 100
      ? score
      : null;
  }

  const assessment = calculateRating({

    financial: ratingNumber("financial"),
    valuation: ratingNumber("valuation"),
    demand: ratingNumber("demand"),
    gmp: ratingNumber("gmp"),
    growth: ratingNumber("growth"),
    governance: ratingNumber("governance"),

  });

  const finalRating =
    expertRating || assessment.rating;

  // MAIN INTERFACE

  return (

    <form action={saveFinancials}>

      <input
        type="hidden"
        name="ipo_id"
        value={ipoId}
      />

      {/* FINANCIAL DATA ENTRY */}

      <section className="research-summary">

        <p className="section-tag">
          FINANCIAL DATA ENTRY
        </p>

        <h2>Enter IPO Financial Information</h2>

        <p>
          Enter financial amounts in ₹ crore.
          EPS, IPO price and GMP are in ₹ per share.
          Use three consecutive annual reporting periods.
        </p>

        <div className="financial-input-grid">

          {fields.map((field) => (

            <div
              className="financial-input"
              key={field.key}
            >

              <label htmlFor={field.key}>
                {field.label}
              </label>

              <input
                id={field.key}
                name={field.key}
                type="number"
                step="any"
                placeholder="Enter value"
                value={values[field.key] || ""}
                onChange={(e) => {

                  setValues((previous) => ({
                    ...previous,
                    [field.key]: e.target.value,
                  }));

                  setNeedsReview(true);

                  setAutoMessage(
                    "Financial information changed. Regenerate or review category scores."
                  );

                }}
              />

            </div>

          ))}

        </div>

        <button
          type="button"
          className="reset-filters"
          onClick={() => {

            if (
              window.confirm(
                "Clear all financial and rating inputs?"
              )
            ) {

              setValues({});
              setRatingScores({});
              setExpertRating("");
              setExpertRemarks("");
              setAutoMessage("");
              setNeedsReview(false);

            }

          }}
        >
          Clear All Values
        </button>

      </section>

      {/* FINANCIAL ANALYSIS */}

      <section className="research-summary">

        <p className="section-tag">
          AUTOMATIC FINANCIAL ANALYSIS
        </p>

        <h2>Calculated Financial Ratios</h2>

        <div className="financial-result-grid">

          {results.map((result) => (

            <div
              className="financial-result"
              key={result.label}
            >

              <p>{result.label}</p>

              <h3>{result.value}</h3>

            </div>

          ))}

        </div>

        <p style={{ marginTop: 25 }}>

          Calculations are based on the information
          entered. GMP is unofficial and does not
          guarantee listing gains. N/A indicates
          missing or unsuitable inputs.

        </p>

      </section>

      {/* AUTOMATIC RATING ENGINE */}

      <section className="research-summary">

        <p className="section-tag">
          FINTREX VENTURE RATING ENGINE
        </p>

        <h2>IPO Rating Assessment</h2>

        <p>
          Generate suggested scores automatically
          or enter your own category scores.
        </p>

        <button
          type="button"
          className="btn primary"
          style={{
            marginTop: 15,
            marginBottom: 20,
          }}
          onClick={generateAutoScores}
        >

          Generate Automatic Scores →

        </button>

        {autoMessage && (

          <p style={{ marginBottom: 20 }}>

            {autoMessage}

          </p>

        )}

        <div className="financial-input-grid">

          {ratingCategories.map((category) => (

            <div
              className="financial-input"
              key={category.key}
            >

              <label htmlFor={`rating_${category.key}`}>
                {category.label}
              </label>

              <input
                id={`rating_${category.key}`}
                name={`score_${category.key}`}
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Score out of 100"
                value={ratingScores[category.key] || ""}
                onChange={(e) => {

                  setRatingScores((previous) => ({
                    ...previous,
                    [category.key]: e.target.value,
                  }));

                  setNeedsReview(true);

                }}
              />

              {category.key === "governance" && (

                <small>
                  Manual assessment required
                </small>

              )}

            </div>

          ))}

        </div>

        {/* RATING RESULTS */}

        <div className="financial-result-grid">

          <div className="financial-result">

            <p>Calculated Score</p>

            <h3>
              {assessment.score === null
                ? "Pending"
                : `${assessment.score.toFixed(2)} / 100`}
            </h3>

          </div>

          <div className="financial-result">

            <p>Calculated Rating</p>

            <h3>
              {assessment.rating || "Pending"}
            </h3>

          </div>

          <div className="financial-result">

            <p>Assessment Completeness</p>

            <h3>
              {assessment.completeness}%
            </h3>

          </div>

          <div className="financial-result">

            <p>AI Research Rating</p>

            <h3>Pending</h3>

          </div>

        </div>

        {/* EXPERT RATING */}

        <div
          className="research-admin-form"
          style={{ marginTop: 25 }}
        >

          <label htmlFor="expert_rating">
            Expert Rating Override
          </label>

          <select
            id="expert_rating"
            name="expert_rating"
            value={expertRating}
            onChange={(e) => {
              setExpertRating(e.target.value);
              setNeedsReview(true);
            }}
          >

            <option value="">
              Use Calculated Rating
            </option>

            {ratingGrades.map((grade) => (

              <option
                key={grade}
                value={grade}
              >
                {grade}
              </option>

            ))}

          </select>

          <label htmlFor="expert_remarks">
            Expert Remarks
          </label>

          <textarea
            id="expert_remarks"
            name="expert_remarks"
            rows={6}
            maxLength={10000}
            required={Boolean(expertRating)}
            placeholder="Explain strengths, valuation concerns, risks and rating decisions."
            value={expertRemarks}
            onChange={(e) => {
              setExpertRemarks(e.target.value);
              setNeedsReview(true);
            }}
          />

          <small>
            Remarks are mandatory when an expert
            rating override is selected.
          </small>

        </div>

        {/* FINAL RATING */}

        <div
          className="financial-result"
          style={{
            marginTop: 25,
            textAlign: "center",
          }}
        >

          <p>
            FINTREX VENTURE FINAL RATING - DRAFT
          </p>

          <h3 style={{ fontSize: 48 }}>

            {finalRating || "Pending"}

          </h3>

          <p>

            {expertRating
              ? "Based on Expert Assessment"
              : "Based on Calculated Assessment"}

          </p>

        </div>

        {needsReview && (

          <div style={{ marginTop: 25 }}>

            <p>
              Review all category scores, expert
              rating and remarks before saving.
            </p>

            <button
              type="button"
              className="btn primary"
              onClick={() => setNeedsReview(false)}
            >

              Confirm Rating Review

            </button>

          </div>

        )}

        <p style={{ marginTop: 20 }}>

          Automatic scores are rule-based suggestions.
          The methodology is not backtested or
          sector-specific. Ratings remain private
          drafts. AI integration is pending.

        </p>

      </section>

      {/* SAVE FINANCIAL ANALYSIS AND RATING */}

      <button
        type="submit"
        className="btn primary"
        disabled={needsReview}
        style={{
          marginTop: 25,
          marginBottom: 40,
          opacity: needsReview ? 0.5 : 1,
        }}
      >

        Save Financial Analysis & Rating →

      </button>

    </form>

  );
}
