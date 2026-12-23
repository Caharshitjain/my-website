
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// VERIFY ADMIN ACCESS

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
    .single();

  if (error || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return { supabase, user };

}

// ERROR MESSAGE

function fail(message: string, ipoId = ""): never {

  redirect(
    "/admin/research?ipo_id=" +
    encodeURIComponent(ipoId) +
    "&error=" +
    encodeURIComponent(message)
  );

}

// SUCCESS MESSAGE

function success(message: string, ipoId: string): never {

  revalidatePath("/admin/research");
  revalidatePath(`/ipo/${ipoId}`);

  redirect(
    "/admin/research?ipo_id=" +
    encodeURIComponent(ipoId) +
    "&message=" +
    encodeURIComponent(message)
  );

}

// SAVE RESEARCH DRAFT

export async function saveResearch(formData: FormData) {

  const { supabase, user } = await requireAdmin();

  const ipoId = String(
    formData.get("ipo_id") ?? ""
  ).trim();

  const reportMarkdown = String(
    formData.get("report_markdown") ?? ""
  ).trim();

  if (!ipoId) {
    fail("Please select an IPO.");
  }

  if (!reportMarkdown) {
    fail("Please enter your research report.", ipoId);
  }

  if (reportMarkdown.length > 100000) {
    fail("Research report is too long.", ipoId);
  }

  const { data: ipo, error: ipoError } =
    await supabase
      .from("ipos")
      .select("id")
      .eq("id", ipoId)
      .single();

  if (ipoError || !ipo) {
    fail("Selected IPO was not found.", ipoId);
  }

  const { error } = await supabase
    .from("ipo_reports")
    .upsert(
      {
        ipo_id: ipoId,
        report_markdown: reportMarkdown,
        premium_only: true,
        is_published: false,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "ipo_id",
      }
    )
    .select("id")
    .single();

  if (error) {

    console.error("Research save error:", error.code);

    fail("Unable to save research draft.", ipoId);

  }

  success("Research draft saved successfully.", ipoId);

}

// PUBLISH PREMIUM RESEARCH

export async function publishResearch(formData: FormData) {

  const { supabase, user } = await requireAdmin();

  const ipoId = String(
    formData.get("ipo_id") ?? ""
  ).trim();

  if (!ipoId) {
    fail("Please select an IPO.");
  }

  const { data: ipo, error: ipoError } =
    await supabase
      .from("ipos")
      .select("id, is_published")
      .eq("id", ipoId)
      .single();

  if (ipoError || !ipo?.is_published) {
    fail("Publish the IPO record first.", ipoId);
  }

  const { data: report, error: reportError } =
    await supabase
      .from("ipo_reports")
      .select("id, report_markdown, updated_at")
      .eq("ipo_id", ipoId)
      .single();

  if (
    reportError ||
    !report ||
    !report.report_markdown?.trim()
  ) {
    fail("Save a valid research draft first.", ipoId);
  }

  const { error } = await supabase
    .from("ipo_reports")
    .update({
      is_published: true,
      premium_only: true,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", report.id)
    .eq("updated_at", report.updated_at)
    .select("id")
    .single();

  if (error) {

    console.error("Publication error:", error.code);

    fail(
      "Unable to publish. Reload the report and try again.",
      ipoId
    );

  }

  success("Premium research published successfully.", ipoId);

}

// UNPUBLISH PREMIUM RESEARCH

export async function unpublishResearch(formData: FormData) {

  const { supabase, user } = await requireAdmin();

  const ipoId = String(
    formData.get("ipo_id") ?? ""
  ).trim();

  if (!ipoId) {
    fail("Please select an IPO.");
  }

  const { error } = await supabase
    .from("ipo_reports")
    .update({
      is_published: false,
      premium_only: true,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("ipo_id", ipoId)
    .select("id")
    .single();

  if (error) {

    console.error("Unpublish error:", error.code);

    fail("Unable to unpublish research.", ipoId);

  }

  success(
    "Research unpublished and returned to draft.",
    ipoId
  );

}
