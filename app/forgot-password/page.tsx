import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { requestPasswordReset } from "./actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
}) {

  const params = await searchParams;

  return (

    <main className="ipo-home">

      <SiteHeader />

      <div className="registration-page">

        <div className="registration-card">

          <Link href="/" className="registration-logo">
            FinTrex<span> Venture</span>
          </Link>

          <p className="section-tag">
            SECURE ACCOUNT RECOVERY
          </p>

          <h1>Forgot Password?</h1>

          <p className="registration-description">
            Enter your registered email address.
            We will send you a secure link to
            reset your password.
          </p>

          {params.error && (
            <div className="registration-error">
              {params.error}
            </div>
          )}

          {params.message && (
            <div className="registration-success">
              {params.message}
            </div>
          )}

          <form action={requestPasswordReset}>

            <label htmlFor="email">
              Registered Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your registered email"
              maxLength={254}
              required
            />

          <button
  type="submit"
  className="registration-button"
>
  Send Password Reset Link →
</button>

          </form>

          <div className="registration-benefits">

            <p>✓ Secure password recovery</p>

            <p>✓ Time-limited password reset link</p>

            <p>✓ Existing membership remains unchanged</p>

          </div>

          <p className="registration-login">
            Remember your password?{" "}
            <Link href="/login">Sign In</Link>
          </p>

          <Link href="/" className="registration-back">
            ← Back to Homepage
          </Link>

        </div>

      </div>

      <SiteFooter />

    </main>

  );

}