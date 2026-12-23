import { signIn } from "./actions";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default async function LoginPage({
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

      {/* COMMON WEBSITE HEADER */}

      <SiteHeader />

      {/* LOGIN SECTION */}

      <div className="registration-page">

        <div className="registration-card">

          <a href="/" className="registration-logo">
            FinTrex<span> Venture</span>
          </a>

          <p className="section-tag">
            SECURE ACCOUNT ACCESS
          </p>

          <h1>Welcome Back</h1>

          <p className="registration-description">
            Sign in to access your Fintrex Venture
            IPO research account.
          </p>

          {/* LOGIN ERROR MESSAGE */}

          {params.error && (

            <div className="registration-error">
              {params.error}
            </div>

          )}

          {/* SUCCESS MESSAGE */}

          {params.message && (

            <div className="registration-success">
              {params.message}
            </div>

          )}

          {/* LOGIN FORM */}

          <form action={signIn}>

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              required
            />

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
            />

            <button
              type="submit"
              className="registration-button"
            >
              Sign In →
            </button>

          </form>

          {/* CREATE ACCOUNT SECTION */}

          <div style={{
            borderTop: "1px solid #334155",
            marginTop: 30,
            paddingTop: 25,
            textAlign: "center",
          }}>

            <p style={{
              color: "#94a3b8",
              marginBottom: 15,
            }}>
              Don't have an account?
            </p>

            <a
              href="/register"
              style={{
                display: "block",
                padding: 14,
                border: "1px solid #34d399",
                borderRadius: 8,
                color: "#34d399",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Create Free Account →
            </a>

          </div>

          {/* CUSTOMER BENEFITS */}

          <div className="registration-benefits">

            <p>✓ Free IPO Ratings</p>

            <p>✓ Mainboard and SME IPO Research</p>

            <p>✓ Personal Customer Dashboard</p>

            <p>✓ Optional Premium Membership</p>

          </div>

          <a href="/" className="registration-back">
            ← Back to Homepage
          </a>

        </div>

      </div>

      {/* COMMON WEBSITE FOOTER */}

      <SiteFooter />

    </main>

  );

}