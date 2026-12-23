import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { resetPassword } from "./actions";

import {
  verifyRecoveryToken,
  readSessionId,
} from "@/lib/recovery";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
  }>;
}) {

  const params = await searchParams;
  const supabase = await createClient();
  const cookieStore = await cookies();

  const recoveryToken =
    cookieStore.get("fv_recovery_user")?.value;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const sessionId = session
    ? readSessionId(session.access_token)
    : "";

  if (
    error ||
    !user ||
    !sessionId ||
    !recoveryToken ||
    !verifyRecoveryToken(
      recoveryToken,
      user.id,
      sessionId
    )
  ) {
    redirect(
      "/forgot-password?error=" +
      encodeURIComponent(
        "Invalid or expired recovery session."
      )
    );
  }

  return (
    <main className="ipo-home">

      <SiteHeader />

      <div className="registration-page">

        <div className="registration-card">

          <Link
            href="/"
            className="registration-logo"
          >
            FinTrex<span> Venture</span>
          </Link>

          <p className="section-tag">
            SECURE PASSWORD RESET
          </p>

          <h1>Create New Password</h1>

          <p className="registration-description">
            Enter and confirm your new password
            to recover your account.
          </p>

          {params.error && (
            <div className="registration-error">
              {params.error}
            </div>
          )}

          <form action={resetPassword}>

            <label htmlFor="password">
              New Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter new password"
              minLength={8}
              maxLength={72}
              required
            />

            <p style={{
              color: "#94a3b8",
              fontSize: 12,
              marginBottom: 18,
            }}>
              Minimum 8 characters with uppercase,
              lowercase and numbers.
            </p>

            <label htmlFor="confirm_password">
              Confirm New Password
            </label>

            <input
              id="confirm_password"
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              minLength={8}
              maxLength={72}
              required
            />

            <button
              type="button"
              className="registration-button"
              disabled
            >
              Reset Password →
            </button>

          </form>

          <div className="registration-benefits">
            <p>✓ Secure password recovery</p>
            <p>✓ Existing membership retained</p>
            <p>✓ Account information unchanged</p>
          </div>

          <Link
            href="/login"
            className="registration-back"
          >
            ← Back to Sign In
          </Link>

        </div>

      </div>

      <SiteFooter />

    </main>
  );
}