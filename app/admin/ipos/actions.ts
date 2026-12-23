"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveIPO(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    throw new Error("Administrator access required.");
  }

  const read = (key: string) =>
    String(formData.get(key) ?? "").trim();

  const companyName = read("company_name");
  const segment = read("segment");
  const status = read("status");
  const rating = read("rating");
  const lotSize = read("lot_size")
    ? Number(read("lot_size"))
    : null;

  const published = read("intent") === "publish";

  if (
    !companyName ||
    !["Mainboard", "SME"].includes(segment) ||
    !["upcoming", "open", "closed", "listed", "withdrawn"].includes(status) ||
    (rating && !["AA+", "AA", "A", "BB+", "BB", "B", "C"].includes(rating)) ||
    (published && !rating) ||
    (lotSize !== null && (!Number.isInteger(lotSize) || lotSize <= 0))
  ) {
    redirect("/admin/ipos?error=Invalid+IPO+details");
  }

  const slug =
    companyName.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" + crypto.randomUUID().slice(0, 8);

  const { error } = await supabase
    .from("ipos")
    .insert({
      company_name: companyName,
      slug: slug,
      segment: segment,
      status: status,
      price_band: read("price_band") || null,
      issue_size: read("issue_size") || null,
      lot_size: lotSize,
      open_date: read("open_date") || null,
      close_date: read("close_date") || null,
      listing_date: read("listing_date") || null,
      rating: rating || null,
      free_summary: read("free_summary") || null,
      is_published: published,
    });

  if (error) {
    console.error("IPO save failed:", error.message);
    redirect("/admin/ipos?error=Unable+to+save+IPO");
  }

  revalidatePath("/");
  revalidatePath("/admin/ipos");

  redirect("/admin/ipos?success=1");
}
async function requireAdmin() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    throw new Error("Administrator access required.");
  }

  return supabase;
}

export async function updateIPO(formData: FormData) {
  const supabase = await requireAdmin();

  const read = (key: string) =>
    String(formData.get(key) ?? "").trim();

  const id = read("id");
  const companyName = read("company_name");
  const segment = read("segment");
  const status = read("status");
  const rating = read("rating");
  const lotSize = read("lot_size")
    ? Number(read("lot_size"))
    : null;

  if (
    !id ||
    !companyName ||
    !["Mainboard", "SME"].includes(segment) ||
    !["upcoming", "open", "closed", "listed", "withdrawn"].includes(status) ||
    !["AA+", "AA", "A", "BB+", "BB", "B", "C"].includes(rating) ||
    (lotSize !== null && (!Number.isInteger(lotSize) || lotSize <= 0))
  ) {
    redirect("/admin/ipos?error=Invalid+IPO+details");
  }

  const { data, error } = await supabase
    .from("ipos")
    .update({
      company_name: companyName,
      segment: segment,
      status: status,
      price_band: read("price_band") || null,
      issue_size: read("issue_size") || null,
      lot_size: lotSize,
      open_date: read("open_date") || null,
      close_date: read("close_date") || null,
      listing_date: read("listing_date") || null,
      rating: rating,
      free_summary: read("free_summary") || null,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirect("/admin/ipos?error=Unable+to+update+IPO");
  }

  revalidatePath("/");
  revalidatePath("/admin/ipos");

  redirect("/admin/ipos?success=updated");
}

export async function togglePublish(formData: FormData) {
  const supabase = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "");

  if (!id || !["publish", "unpublish"].includes(intent)) {
    redirect("/admin/ipos?error=Invalid+request");
  }

  const publish = intent === "publish";

  let query = supabase
    .from("ipos")
    .update({ is_published: publish })
    .eq("id", id);

  if (publish) {
    query = query.in("rating", [
      "AA+", "AA", "A", "BB+", "BB", "B", "C"
    ]);
  }

  const { data, error } = await query
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirect("/admin/ipos?error=Unable+to+change+visibility");
  }

  revalidatePath("/");
  revalidatePath("/admin/ipos");

  redirect("/admin/ipos?success=visibility");
}

export async function deleteIPO(formData: FormData) {
  const supabase = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (!id || confirmation !== "DELETE") {
    redirect("/admin/ipos?error=Deletion+not+confirmed");
  }

  const { data, error } = await supabase
    .from("ipos")
    .delete()
    .eq("id", id)
    .eq("is_published", false)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirect("/admin/ipos?error=Unable+to+delete+IPO");
  }

  revalidatePath("/");
  revalidatePath("/admin/ipos");

  redirect("/admin/ipos?success=deleted");
}
