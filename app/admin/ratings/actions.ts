
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getRating } from "../analysis/ratingEngine";

const grades = [
  "AA+", "AA", "A", "BB+", "BB", "B", "C",
];

// VERIFY ADMINISTRATOR ACCESS

async function requireAdmin() {

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "admin") {
    throw new Error("Administrator access required.");
  }

  return supabase;
}

// VALIDATE IPO ID

function getIPOId(formData: FormData) {

  const ipoId = String(
    formData.get("ipo_id") || ""
  );

  if (!/^[0-9a-f-]{36}$/i.test(ipoId)) {
    throw new Error("Invalid IPO selection.");
  }

  return ipoId;
}

// REFRESH WEBSITE

function refreshWebsite() {

  revalidatePath("/");
  revalidatePath("/admin/ratings");
  revalidatePath("/ipo", "layout");

}

// PUBLISH IPO RATING

export async function publishRating(
  formData: FormData
) {

  const supabase = await requireAdmin();

  const ipoId = getIPOId(formData);

  const summary = String(
    formData.get("public_summary") || ""
  ).trim();

  if (formData.get("approved") !== "yes") {
    throw new Error("Rating approval is required.");
  }

  if (!summary || summary.length > 3000) {
    throw new Error(
      "Enter a public summary of up to 3,000 characters."
    );
  }

  // CHECK IPO PUBLICATION STATUS

  const { data: ipo, error: ipoError } =
    await supabase
      .from("ipos")
      .select("id, is_published")
      .eq("id", ipoId)
      .maybeSingle();

  if (ipoError || !ipo) {
    throw new Error("IPO not found.");
  }

  if (!ipo.is_published) {
    throw new Error(
      "Publish the IPO record before publishing its rating."
    );
  }

  // RETRIEVE SAVED FINANCIAL RATING

  const { data: financials, error: financialError } =
    await supabase
      .from("ipo_financials")
      .select(`
        financial_score,
        calculated_rating,
        expert_rating,
        expert_remarks,
        final_rating,
        rating_completeness,
        updated_at
      `)
      .eq("ipo_id", ipoId)
      .maybeSingle();

  if (financialError || !financials) {
    throw new Error("Saved financial analysis not found.");
  }

  // CHECK THAT THE REVIEWED DRAFT HAS NOT CHANGED

  const reviewedVersion = String(
    formData.get("reviewed_version") || ""
  );

  if (reviewedVersion !== financials.updated_at) {
    throw new Error(
      "Financial analysis has changed. Reload and review the latest rating."
    );
  }

  // VALIDATE ASSESSMENT

  if (
    Number(financials.rating_completeness) !== 100 ||
    financials.financial_score === null
  ) {
    throw new Error(
      "Complete all six rating categories before publication."
    );
  }

  const score = Number(financials.financial_score);

  if (
    !Number.isFinite(score) ||
    score < 0 ||
    score > 100
  ) {
    throw new Error("Invalid calculated score.");
  }

  const calculatedRating = getRating(score);

  if (financials.calculated_rating !== calculatedRating) {
    throw new Error(
      "Calculated rating is inconsistent. Review and save financial analysis again."
    );
  }

  const finalRating =
    financials.expert_rating || calculatedRating;

  if (
    !grades.includes(finalRating) ||
    financials.final_rating !== finalRating
  ) {
    throw new Error("Invalid saved final rating.");
  }

  if (
    financials.expert_rating &&
    !financials.expert_remarks?.trim()
  ) {
    throw new Error("Expert rating remarks are required.");
  }

  const ratingSource = financials.expert_rating
    ? "expert"
    : "calculated";

  const now = new Date().toISOString();

  // SAVE APPROVED PUBLIC RATING

  const { data: saved, error: saveError } =
    await supabase
      .from("ipo_public_ratings")
      .upsert({

        ipo_id: ipoId,

        published_rating: finalRating,

        published_score: score,

        rating_source: ratingSource,

        public_summary: summary,

        is_published: true,

        published_at: now,

        updated_at: now,

      }, {
        onConflict: "ipo_id",
      })
      .select("ipo_id")
      .single();

  if (saveError || !saved) {

    console.error(
      "Rating publication failed:",
      saveError?.message
    );

    throw new Error("Unable to publish IPO rating.");

  }

  refreshWebsite();

  redirect(
    `/admin/ratings?ipo=${encodeURIComponent(ipoId)}&status=published`
  );

}

// UNPUBLISH IPO RATING

export async function unpublishRating(
  formData: FormData
) {

  const supabase = await requireAdmin();

  const ipoId = getIPOId(formData);

  const { data, error } = await supabase
    .from("ipo_public_ratings")
    .update({

      is_published: false,

      updated_at: new Date().toISOString(),

    })
    .eq("ipo_id", ipoId)
    .select("ipo_id")
    .single();

  if (error || !data) {
    throw new Error("Unable to unpublish IPO rating.");
  }

  refreshWebsite();

  redirect(
    `/admin/ratings?ipo=${encodeURIComponent(ipoId)}&status=unpublished`
  );

}
