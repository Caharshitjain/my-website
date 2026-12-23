
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { calculateRating } from "./ratingEngine";

export async function saveFinancials(formData: FormData) {

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    throw new Error("Administrator access required.");
  }

  const ipoId = String(
    formData.get("ipo_id") || ""
  ).trim();

  if (!ipoId) {
    throw new Error("Please select an IPO.");
  }

  function number(key: string) {

    const value = String(
      formData.get(key) || ""
    ).trim();

    if (!value) return null;

    const result = Number(value);

    if (!Number.isFinite(result)) {
      throw new Error("Invalid financial value: " + key);
    }

    return result;
  }

  function score(key: string) {

    const value = number(key);

    if (value === null) return null;

    if (value < 0 || value > 100) {
      throw new Error("Invalid rating score: " + key);
    }

    return value;
  }

  const scores = {

    financial: score("score_financial"),
    valuation: score("score_valuation"),
    demand: score("score_demand"),
    gmp: score("score_gmp"),
    growth: score("score_growth"),
    governance: score("score_governance"),

  };

  const assessment = calculateRating(scores);

  const allowedRatings = [
    "AA+", "AA", "A", "BB+", "BB", "B", "C",
  ];

  const expertRating = String(
    formData.get("expert_rating") || ""
  ).trim();

  if (
    expertRating &&
    !allowedRatings.includes(expertRating)
  ) {
    throw new Error("Invalid expert rating.");
  }

  const expertRemarks = String(
    formData.get("expert_remarks") || ""
  ).trim();

  if (expertRemarks.length > 10000) {
    throw new Error("Expert remarks are too long.");
  }

  if (expertRating && !expertRemarks) {
    throw new Error("Please explain the expert rating.");
  }

  const finalRating =
    expertRating || assessment.rating || null;

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("ipo_financials")
    .upsert(
      {
        ipo_id: ipoId,

        // FINANCIAL INFORMATION

        revenue1: number("revenue1"),
        revenue2: number("revenue2"),
        revenue3: number("revenue3"),

        pat1: number("pat1"),
        pat2: number("pat2"),
        pat3: number("pat3"),

        ebitda: number("ebitda"),
        ebit: number("ebit"),

        debt: number("debt"),
        equity: number("equity"),

        average_equity: number("averageEquity"),
        capital_employed: number("capital"),

        pre_ipo_eps: number("eps"),
        post_ipo_eps: number("postEps"),
        upper_price_band: number("price"),
        industry_pe: number("industryPE"),

        gmp: number("gmp"),

        qib_subscription: number("qib"),
        nii_subscription: number("nii"),
        retail_subscription: number("retail"),

        // CATEGORY SCORES

        score_financial: scores.financial,
        score_valuation: scores.valuation,
        score_demand: scores.demand,
        score_gmp: scores.gmp,
        score_growth: scores.growth,
        score_governance: scores.governance,

        // CALCULATED RATING

        financial_score: assessment.score,
        calculated_rating: assessment.rating,
        rating_completeness: assessment.completeness,

        // AI RATING

        ai_rating: null,

        // EXPERT RATING

        expert_rating: expertRating || null,
        expert_remarks: expertRemarks || null,

        // FINAL RATING

        final_rating: finalRating,

        // AUDIT INFORMATION

        updated_by: user.id,
        updated_at: now,
        rating_updated_at: now,
      },

      { onConflict: "ipo_id" }

    )
    .select("ipo_id")
    .single();

  if (error || !data) {

    console.error(
      "Financial analysis save error:",
      error?.message
    );

    throw new Error(
      "Unable to save financial analysis and rating."
    );
  }

  revalidatePath("/admin/analysis");

  redirect(
    `/admin/analysis?ipo=${encodeURIComponent(ipoId)}&success=1`
  );
}
