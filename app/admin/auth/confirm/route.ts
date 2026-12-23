
import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {

  const { searchParams } = new URL(request.url);

  const token_hash = searchParams.get("token_hash");

  const type = searchParams.get("type");

  if (token_hash && type === "email") {

    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as EmailOtpType,
    });

    if (!error) {

      redirect("/dashboard");

    }

  }

  redirect(
    "/register?error=Invalid%20or%20expired%20verification%20link."
  );

}
