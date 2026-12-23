import "server-only";
import { createClient } from "@/lib/supabase/server";

export type MembershipPlan =
  | "guest"
  | "free"
  | "monthly"
  | "annual"
  | "staff"
  | "error";

export type MembershipResult = {
  plan: MembershipPlan;
  startsAt: string | null;
  endsAt: string | null;
};

export async function getMembership(): Promise<MembershipResult> {

  const emptyResult = (
    plan: MembershipPlan
  ): MembershipResult => ({
    plan,
    startsAt: null,
    endsAt: null,
  });

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (
    authError &&
    authError.name !== "AuthSessionMissingError"
  ) {
    return emptyResult("error");
  }

  if (!user) {
    return emptyResult("guest");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile) {
    return emptyResult("error");
  }

  if (
    profile.role === "admin" ||
    profile.role === "analyst"
  ) {
    return emptyResult("staff");
  }

  if (profile.role !== "user") {
    return emptyResult("error");
  }

  const now = new Date().toISOString();

  const { data: membership, error } =
    await supabase
      .from("subscriptions")
      .select("plan_code, starts_at, ends_at")
      .eq("user_id", user.id)
      .eq("status", "active")
      .in("plan_code", ["monthly", "annual"])
      .lte("starts_at", now)
      .gt("ends_at", now)
      .order("ends_at", { ascending: false })
      .limit(1)
      .maybeSingle();

  if (error) {
    return emptyResult("error");
  }

  if (!membership) {
    return emptyResult("free");
  }

  if (
    membership.plan_code !== "monthly" &&
    membership.plan_code !== "annual"
  ) {
    return emptyResult("error");
  }

  return {
    plan: membership.plan_code,
    startsAt: membership.starts_at,
    endsAt: membership.ends_at,
  };
}