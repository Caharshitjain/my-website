"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requestPasswordReset(
  formData: FormData
) {

  const email = String(
    formData.get("email") ?? ""
  ).trim().toLowerCase();

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {

    redirect(
      "/forgot-password?error=" +
      encodeURIComponent(
        "Please enter a valid email address."
      )
    );

  }

  const supabase = await createClient();

  const siteUrl =
    process.env.SITE_URL ||
    "http://localhost:3000";

  const { error } =
    await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${siteUrl}/auth/recovery`,
      }
    );

  if (error) {

    console.error(
      "Password recovery request:",
      error.code
    );

  }

  redirect(
    "/forgot-password?message=" +
    encodeURIComponent(
      "If an account exists for this email address, " +
      "you may receive a password reset link. " +
      "Please check your inbox and spam folder."
    )
  );

}