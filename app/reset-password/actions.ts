"use server";

import { redirect } from "next/navigation";

export async function resetPassword(
  _formData: FormData
) {
  redirect("/login?error=Password+recovery+is+currently+unavailable.");
}