"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const allowedActions = [
  "activate_monthly",
  "activate_annual",
  "extend_monthly",
  "extend_annual",
  "cancel",
];

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(message: string): never {
  redirect(
    "/admin/memberships?error=" +
      encodeURIComponent(message)
  );
}

export async function manageMembership(
  formData: FormData
) {
  const supabase = await createClient();

  // Verify authenticated user

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Verify administrator role

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  // Read submitted membership details

  const userId = String(
    formData.get("user_id") ?? ""
  ).trim();

  const action = String(
    formData.get("action") ?? ""
  ).trim();

  const subscriptionId = String(
    formData.get("subscription_id") ?? ""
  ).trim();

  const expectedExpiry = String(
    formData.get("expected_expiry") ?? ""
  ).trim();

  // Validate customer and requested action

  if (!uuidPattern.test(userId)) {
    fail("Invalid customer selected.");
  }

  if (!allowedActions.includes(action)) {
    fail("Invalid membership action.");
  }

  const requiresSubscription = [
    "extend_monthly",
    "extend_annual",
    "cancel",
  ].includes(action);

  if (requiresSubscription) {
    if (!uuidPattern.test(subscriptionId)) {
      fail("Invalid subscription selected.");
    }

    if (
      !expectedExpiry ||
      Number.isNaN(Date.parse(expectedExpiry))
    ) {
      fail("Invalid membership expiry date.");
    }
  }

  // Execute secure Supabase function

  const { data, error } = await supabase.rpc(
    "manage_membership",
    {
      p_user_id: userId,
      p_action: action,
      p_subscription_id: requiresSubscription
        ? subscriptionId
        : null,
      p_expected_expiry: requiresSubscription
        ? expectedExpiry
        : null,
    }
  );

  if (error || !data) {
    console.error(
      "Membership action failed:",
      error?.code
    );

    const allowedErrors = [
      "Customer already has an active or scheduled membership",
      "No eligible membership found",
      "Membership has changed. Refresh and try again",
      "Scheduled membership cannot be extended yet",
      "Invalid customer",
    ];

    if (
      error &&
      allowedErrors.includes(error.message)
    ) {
      fail(error.message);
    }

    if (error?.code === "23P01") {
      fail("Overlapping membership is not allowed.");
    }

    fail(
      "Unable to complete membership action. Please refresh and try again."
    );
  }

  // Success messages

  const messages: Record<string, string> = {
    activate_monthly:
      "Monthly membership activated successfully.",

    activate_annual:
      "Annual membership activated successfully.",

    extend_monthly:
      "Membership extended by one month.",

    extend_annual:
      "Membership extended by one year.",

    cancel:
      "Membership cancelled successfully.",
  };

  // Refresh affected website pages

  revalidatePath("/admin/memberships");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/membership");
  revalidatePath("/ipo/[id]", "page");

  redirect(
    "/admin/memberships?message=" +
      encodeURIComponent(messages[action])
  );
}