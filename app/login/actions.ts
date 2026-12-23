
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {

  const email = String(
    formData.get("email") ?? ""
  ).trim();

  const password = String(
    formData.get("password") ?? ""
  );

  // VALIDATE LOGIN DETAILS

  if (!email || !password) {
    redirect(
      "/login?error=Enter%20your%20email%20and%20password"
    );
  }

  // CONNECT TO SUPABASE

  let supabase;

  try {

    supabase = await createClient();

  } catch {

    redirect(
      "/login?error=Supabase%20configuration%20is%20pending"
    );

  }

  // AUTHENTICATE USER

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error || !data.user) {

    redirect(
      "/login?error=Unable%20to%20sign%20in.%20Check%20your%20details."
    );

  }

  // CHECK ACCOUNT ROLE

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

  // SAFE FALLBACK IF PROFILE IS UNAVAILABLE

  if (profileError || !profile) {

    redirect("/dashboard");

  }

  // ADMINISTRATOR AND ANALYST LOGIN

  if (
    profile.role === "admin" ||
    profile.role === "analyst"
  ) {

    redirect("/admin");

  }

  // CUSTOMER LOGIN

  redirect("/dashboard");

}

// SIGN OUT

export async function signOut() {

  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error("Unable to sign out. Please try again.");
  }

  redirect("/login");

}
