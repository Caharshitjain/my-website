"use server";

import { createClient } from "../../../lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateEnquiry(formData: FormData) {

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const id = String(formData.get("id") || "");

  const status = String(
    formData.get("status") || ""
  );

  const adminNotes = String(
    formData.get("admin_notes") || ""
  ).trim();

  const expectedUpdatedAt = String(
    formData.get("updated_at") || ""
  );

  const allowedStatuses = [
    "new",
    "in_progress",
    "resolved",
  ];

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
    !allowedStatuses.includes(status) ||
    adminNotes.length > 3000 ||
    !expectedUpdatedAt ||
    !Number.isFinite(Date.parse(expectedUpdatedAt))
  ) {
    redirect("/admin/enquiries?error=invalid");
  }

  const { data, error } = await supabase
    .from("contact_enquiries")
    .update({
      status,
      admin_notes: adminNotes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("updated_at", expectedUpdatedAt)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirect("/admin/enquiries?error=update");
  }

  revalidatePath("/admin/enquiries");

  redirect("/admin/enquiries?success=updated");

}