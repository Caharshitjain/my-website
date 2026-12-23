import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

import {
  createRecoveryToken,
  readSessionId,
} from "@/lib/recovery";

export async function GET(request: NextRequest) {

  const siteUrl =
    process.env.SITE_URL ||
    "http://localhost:3000";

  const code =
    request.nextUrl.searchParams.get("code");

  const errorUrl = new URL(
    "/forgot-password",
    siteUrl
  );

  errorUrl.searchParams.set(
    "error",
    "Invalid or expired recovery link. Please request a new link."
  );

  if (!code) {
    return NextResponse.redirect(errorUrl);
  }

  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session || !data.user) {
    return NextResponse.redirect(errorUrl);
  }

  const sessionId = readSessionId(
    data.session.access_token
  );

  if (!sessionId) {
    return NextResponse.redirect(errorUrl);
  }

  const cookieStore = await cookies();

  cookieStore.set(
    "fv_recovery_user",
    createRecoveryToken(
      data.user.id,
      sessionId
    ),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    }
  );

  const response = NextResponse.redirect(
    new URL("/reset-password", siteUrl)
  );

  response.headers.set(
    "Cache-Control",
    "no-store"
  );

  response.headers.set(
    "Referrer-Policy",
    "no-referrer"
  );

  return response;

}