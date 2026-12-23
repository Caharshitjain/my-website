
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function register(formData: FormData) {

  const fullName = String(
    formData.get("full_name") ?? ""
  ).trim();

  const email = String(
    formData.get("email") ?? ""
  ).trim().toLowerCase();

  const password = String(
    formData.get("password") ?? ""
  );

  const confirmPassword = String(
    formData.get("confirm_password") ?? ""
  );

  function fail(message: string): never {
    redirect(
      "/register?error=" + encodeURIComponent(message)
    );
  }

  if (!fullName || !email || !password || !confirmPassword) {
    fail("Please complete all required fields.");
  }

  if (fullName.length > 100) {
    fail("Full name is too long.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("Please enter a valid email address.");
  }

  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    fail(
      "Password must contain uppercase, lowercase and numbers, with at least 8 characters."
    );
  }

  if (password !== confirmPassword) {
    fail("Passwords do not match.");
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    console.error("Registration error:", error.code);

    fail(
      "Unable to create account. Check your details or try signing in."
    );
  }

  if (data.session && data.user) {
    redirect("/dashboard");
  }

  redirect(
    "/register?message=" +
    encodeURIComponent(
      "Account registration submitted. Please try signing in."
    )
  );

}
