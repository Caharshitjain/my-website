
"use server";

import { createClient } from "@/lib/supabase/server";
import { generateAIResearch } from "../analysis/aiResearch";
import type { AIResearchResult } from "../analysis/aiResearch";

type ResearchResponse = {
  success: boolean;
  message: string;
  report?: AIResearchResult;
};

export async function runAIResearch(
  ipoId: string,
  sourceText: string
): Promise<ResearchResponse> {

  try {

    const supabase = await createClient();

    // VERIFY AUTHENTICATION

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {

      return {
        success: false,
        message: "Please sign in again.",
      };

    }

    // VERIFY ADMINISTRATOR ACCESS

    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profileError ||
      profile?.role !== "admin"
    ) {

      return {
        success: false,
        message: "Administrator access required.",
      };

    }

    // VALIDATE INPUT

    if (
      typeof ipoId !== "string" ||
      !ipoId.trim()
    ) {

      return {
        success: false,
        message: "Please select an IPO.",
      };

    }

    if (
      typeof sourceText !== "string" ||
      sourceText.length > 80000
    ) {

      return {
        success: false,
        message:
          "Source information must be below 80,000 characters.",
      };

    }

    // RETRIEVE IPO INFORMATION

    const {
      data: ipo,
      error: ipoError,
    } = await supabase
      .from("ipos")
      .select("id, company_name, segment")
      .eq("id", ipoId)
      .maybeSingle();

    if (ipoError || !ipo) {

      return {
        success: false,
        message: "Unable to retrieve IPO information.",
      };

    }

    // RETRIEVE FINANCIAL INFORMATION

    const {
      data: financials,
      error: financialError,
    } = await supabase
      .from("ipo_financials")
      .select(`
        revenue1,
        revenue2,
        revenue3,
        pat1,
        pat2,
        pat3,
        ebitda,
        ebit,
        debt,
        equity,
        average_equity,
        capital_employed,
        pre_ipo_eps,
        post_ipo_eps,
        upper_price_band,
        industry_pe,
        gmp,
        qib_subscription,
        nii_subscription,
        retail_subscription
      `)
      .eq("ipo_id", ipoId)
      .maybeSingle();

    if (financialError) {

      return {
        success: false,
        message: "Unable to retrieve financial information.",
      };

    }

    if (!financials) {

      return {
        success: false,
        message:
          "Please save financial information before generating AI research.",
      };

    }

    // CHECK AVAILABLE FINANCIAL DATA

    const hasFinancialData = Object.values(
      financials
    ).some(
      value => value !== null && value !== undefined
    );

    if (!hasFinancialData) {

      return {
        success: false,
        message:
          "Financial information is empty. Enter financial data first.",
      };

    }

    // GENERATE AI RESEARCH

    const report = await generateAIResearch({

      companyName: ipo.company_name,

      segment: ipo.segment,

      financialData: financials,

      sourceText: sourceText.trim(),

    });

    // RETURN PRIVATE RESEARCH DRAFT

    return {

      success: true,

      message:
        "AI research generated successfully. Expert review is required.",

      report,

    };

  } catch (error) {

    console.error(
      "AI research generation failed:",
      error instanceof Error
        ? error.name
        : "Unknown error"
    );

    return {

      success: false,

      message:
        "AI research generation failed. Check the API configuration, model availability and billing balance.",

    };

  }

}
