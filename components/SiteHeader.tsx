import { createClient } from "@/lib/supabase/server";
import SiteHeaderClient from "./SiteHeaderClient";

export default async function SiteHeader() {

  let isLoggedIn = false;
  let isAdmin = false;

  try {

    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (user && !error) {

      isLoggedIn = true;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      isAdmin =
        profile?.role === "admin" ||
        profile?.role === "analyst";

    }

  } catch {

    isLoggedIn = false;
    isAdmin = false;

  }

  return (

    <SiteHeaderClient
      isLoggedIn={isLoggedIn}
      isAdmin={isAdmin}
    />

  );

}