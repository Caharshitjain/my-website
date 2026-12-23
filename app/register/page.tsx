import { register } from "./actions";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default async function RegisterPage({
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

      {/* REGISTRATION SECTION */}

      <div className="registration-page">

        <div className="registration-card">

          <a href="/" className="registration-logo">
            FinTrex<span> Venture</span>
          </a>

          <p className="section-tag">
            CREATE YOUR FREE ACCOUNT
          </p>

          <h1>Create Your Account</h1>

          <p className="registration-description">
            Join Fintrex Venture and explore IPO
            research for free.
          </p>

          {/* ERROR MESSAGE */}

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

          {/* REGISTRATION FORM */}

          <form action={register}>

            <label htmlFor="full_name">
              Full Name
            </label>

            <input
              id="full_name"
              type="text"
              name="full_name"
              autoComplete="name"
              placeholder="Enter your full name"
              maxLength={100}
              required
            />

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your email address"
              required
            />

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Create your password"
              minLength={8}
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
              Confirm Password
            </label>

            <input
              id="confirm_password"
              type="password"
              name="confirm_password"
              autoComplete="new-password"
              placeholder="Confirm your password"
              minLength={8}
              required
            />

            <button
              type="submit"
              className="registration-button"
            >

              Create Free Account →

            </button>

          </form>

          {/* EXISTING CUSTOMER LOGIN */}

          <p className="registration-login">

            Already have an account?{" "}

            <a href="/login">Sign In</a>

          </p>

          {/* CUSTOMER MEMBERSHIP BENEFITS */}

          <div className="registration-benefits">

            <p>✓ Free IPO Ratings</p>

            <p>✓ Mainboard and SME IPO Coverage</p>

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