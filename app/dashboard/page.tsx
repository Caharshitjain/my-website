import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // LOAD CUSTOMER PROFILE

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  // LOAD ACTIVE MEMBERSHIP

  const now = new Date().toISOString();

  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select(`
      id,
      plan_code,
      status,
      starts_at,
      ends_at
    `)
    .eq("user_id", user.id)
    .eq("status", "active")
    .in("plan_code", ["monthly", "annual"])
    .lte("starts_at", now)
    .gt("ends_at", now)
    .order("ends_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const isPremium = !error && !!subscription;

  const planName = error
    ? "Unavailable"
    : subscription?.plan_code === "monthly"
      ? "Monthly Premium"
      : subscription?.plan_code === "annual"
        ? "Annual Premium"
        : "Free";

  function formatDate(
    date: string | null | undefined
  ) {

    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  }

  const customerName =
    profile?.full_name || user.email || "Member";

  return (

    <main className="ipo-home">

      {/* COMMON WEBSITE HEADER */}

      <SiteHeader />

      <div className="research-container">

        {/* CUSTOMER WELCOME SECTION */}

        <section className="research-header">

          <div>

            <p className="section-tag">
              FINTREX VENTURE MEMBER WORKSPACE
            </p>

            <h1>
              Welcome, {customerName}
            </h1>

            <p>
              Manage your membership and explore
              IPO research.
            </p>

          </div>

          <div className="research-rating">

            <p>CURRENT MEMBERSHIP</p>

            <h2 style={{ color: "#34d399" }}>
              {planName}
            </h2>

          </div>

        </section>

        {/* MEMBERSHIP ERROR MESSAGE */}

        {error && (

          <section className="research-summary">

            <p style={{ color: "#fbbf24" }}>
              Membership information is temporarily
              unavailable. Please try again later.
            </p>

          </section>

        )}

        {/* MEMBERSHIP OVERVIEW */}

        <section className="research-summary">

          <p className="section-tag">
            MY MEMBERSHIP
          </p>

          <h2>Membership Overview</h2>

          <div className="research-grid">

            <div className="research-stat">

              <p>Current Plan</p>

              <h3 style={{ color: "#34d399" }}>
                {planName}
              </h3>

            </div>

            <div className="research-stat">

              <p>Membership Status</p>

              <h3>
                {error
                  ? "Unavailable"
                  : isPremium
                    ? "Active"
                    : "Free Access"}
              </h3>

            </div>

            <div className="research-stat">

              <p>Activation Date</p>

              <h3>
                {formatDate(subscription?.starts_at)}
              </h3>

            </div>

            <div className="research-stat">

              <p>Expiry Date</p>

              <h3>
                {error
                  ? "Unavailable"
                  : isPremium
                    ? formatDate(subscription?.ends_at)
                    : "Unlimited"}
              </h3>

            </div>

          </div>

        </section>

        {/* MEMBERSHIP UPGRADE SECTION */}

        {!isPremium && !error && (

          <section className="premium-research-card">

            <p className="section-tag">
              UPGRADE YOUR MEMBERSHIP
            </p>

            <h2>Unlock Premium IPO Research</h2>

            <p>
              Access detailed financial analysis,
              valuation comparisons, market demand
              and expert research.
            </p>

            <div className="research-grid">

              <div className="research-stat">

                <p>Monthly Premium</p>

                <h3
                  style={{
                    color: "#34d399",
                    fontSize: 36,
                  }}
                >
                  ₹99
                </h3>

                <p>Per month</p>

              </div>

              <div className="research-stat">

                <p>Annual Premium</p>

                <h3
                  style={{
                    color: "#34d399",
                    fontSize: 36,
                  }}
                >
                  ₹999
                </h3>

                <p>Save ₹189 annually</p>

              </div>

            </div>

            <Link
              href="/membership"
              className="primary-btn"
              style={{
                display: "inline-block",
                marginTop: 25,
              }}
            >
              View Membership Plans →
            </Link>

          </section>

        )}

        {/* MEMBER QUICK ACCESS */}

        <section className="research-summary">

          <p className="section-tag">
            MEMBER SERVICES
          </p>

          <h2>Quick Access</h2>

          <div className="research-grid">

            {/* EXPLORE IPOs */}

            <div className="research-stat">

              <h3>Explore IPOs</h3>

              <p>
                Mainboard and SME IPO ratings.
              </p>

              <Link
                href="/#ipos"
                style={{ color: "#34d399" }}
              >
                View IPO Ratings →
              </Link>

            </div>

            {/* PREMIUM REPORTS */}

            <div className="research-stat">

              <h3>Premium Reports</h3>

              <p>
                Explore IPO research and
                membership benefits.
              </p>

              <Link
                href="/#ipos"
                style={{ color: "#34d399" }}
              >
                Explore IPO Research →
              </Link>

            </div>

            {/* PAYMENT HISTORY */}

            <div className="research-stat">

              <h3>Payment History</h3>

              <p>
                View your membership payments
                and transaction history.
              </p>

              <Link
                href="/dashboard/payments"
                style={{ color: "#34d399" }}
              >
                View Payment History →
              </Link>

            </div>

            {/* ACCOUNT INFORMATION */}

            <div className="research-stat">

              <h3>Account Information</h3>

              <p>{customerName}</p>

              <p>{user.email}</p>

            </div>

          </div>

        </section>

        {/* ADMINISTRATOR WORKSPACE */}

        {profile?.role === "admin" && (

          <section className="research-summary">

            <p className="section-tag">
              ADMINISTRATOR ACCESS
            </p>

            <h2>Admin Workspace</h2>

            <p>
              Manage IPO records, ratings,
              research and platform operations.
            </p>

            <Link
              href="/admin"
              className="primary-btn"
              style={{
                display: "inline-block",
                marginTop: 15,
              }}
            >
              Open Admin Dashboard →
            </Link>

          </section>

        )}

      </div>

      {/* FOOTER */}

      <footer className="footer">

        <h3>Fintrex Venture</h3>

        <p>
          Intelligent IPO Research and Financial Analysis
        </p>

        <p className="disclaimer">

          IPO investments are subject to market risks.
          Research ratings do not guarantee returns.

        </p>

        <p>

          © {new Date().getFullYear()} Fintrex Venture.
          All rights reserved.

        </p>

      </footer>

    </main>

  );

}