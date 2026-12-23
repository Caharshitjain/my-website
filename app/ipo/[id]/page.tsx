import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function IPOResearchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {

  const { id } = await params;
  const supabase = await createClient();

  // CUSTOMER AUTHENTICATION

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  let membership = "Free";
  let hasPremiumAccess = false;
  let membershipError = false;

  if (user && !authError) {

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError) {

      membershipError = true;

    } else if (profile?.role === "admin") {

      membership = "Administrator";
      hasPremiumAccess = true;

    } else {

      const now = new Date().toISOString();

      const { data: subscription, error: subError } =
        await supabase
          .from("subscriptions")
          .select("plan_code, ends_at")
          .eq("user_id", user.id)
          .eq("status", "active")
          .in("plan_code", ["monthly", "annual"])
          .lte("starts_at", now)
          .gt("ends_at", now)
          .order("ends_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (subError) {

        membershipError = true;

      } else if (subscription) {

        hasPremiumAccess = true;

        membership =
          subscription.plan_code === "annual"
            ? "Annual Premium"
            : "Monthly Premium";

      }

    }

  }

  // LOAD PUBLISHED IPO INFORMATION

  const { data: ipo, error } = await supabase
    .from("ipos")
    .select(`
      id,
      company_name,
      segment,
      price_band,
      issue_size,
      lot_size,
      status,
      open_date,
      close_date,
      listing_date
    `)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load IPO research.");
  }

  if (!ipo) {
    notFound();
  }

  // LOAD APPROVED PUBLIC RATING

  const {
    data: publicRating,
    error: ratingError,
  } = await supabase
    .from("ipo_public_ratings")
    .select(`
      published_rating,
      published_score,
      rating_source,
      public_summary,
      published_at
    `)
    .eq("ipo_id", id)
    .eq("is_published", true)
    .maybeSingle();

  const approvedRating = ratingError
    ? null
    : publicRating;

  // LOAD AUTHORIZED PREMIUM RESEARCH

  let premiumReport = "";
  let premiumReportError = false;

  if (hasPremiumAccess) {

    const { data: report, error: reportError } =
      await supabase
        .from("ipo_reports")
        .select("report_markdown")
        .eq("ipo_id", id)
        .eq("is_published", true)
        .eq("premium_only", true)
        .maybeSingle();

    if (reportError) {

      premiumReportError = true;

    } else {

      premiumReport = report?.report_markdown || "";

    }

  }

  // RATING METHODOLOGY

  const ratings = [

    { grade: "AA+", label: "Exceptional", color: "excellent" },
    { grade: "AA", label: "Very Strong", color: "excellent" },
    { grade: "A", label: "Strong", color: "strong" },
    { grade: "BB+", label: "Above Average", color: "moderate" },
    { grade: "BB", label: "Moderate", color: "moderate" },
    { grade: "B", label: "Weak", color: "weak" },
    { grade: "C", label: "High Risk", color: "risky" },

  ];

  const currentRating = ratings.find(
    item => item.grade === approvedRating?.published_rating
  );

  // FORMAT DATES

  function formatDate(date: string | null) {

    if (!date) return "To be announced";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "To be announced";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  }

  // FORMAT CALCULATED SCORE

  function formatScore(
    score: number | string | null | undefined
  ) {

    if (
      score === null ||
      score === undefined ||
      String(score).trim() === ""
    ) {
      return "Pending";
    }

    const value = Number(score);

    return Number.isFinite(value) &&
      value >= 0 &&
      value <= 100
      ? `${value.toFixed(2)} / 100`
      : "Pending";

  }

  // RATING SOURCE

  const ratingSource =
    approvedRating?.rating_source === "expert"
      ? "Expert Assessment"
      : approvedRating?.rating_source === "calculated"
        ? "Calculated Assessment"
        : "Pending";

  // PREMIUM FEATURES

  const premiumFeatures = [

    "Detailed Financial Performance Analysis",
    "Revenue and Profit Growth",
    "EBITDA and Profit Margin Analysis",
    "EPS and P/E Ratio Analysis",
    "ROE, ROCE and Debt Equity Analysis",
    "Peer Company Valuation",
    "Business and Industry Analysis",
    "Grey Market Premium Analysis",
    "Subscription and Market Demand",
    "Management and Governance",
    "Listing Gain Outlook",
    "Key Strengths and Risk Factors",
    "Expert Research Conclusion",

  ];

  return (

    <main className="ipo-home">

      {/* NAVIGATION */}

      <SiteHeader />

      <div className="research-container">

        <a
          href="/#ipos"
          className="research-link"
          style={{ color: "#34d399" }}
        >
          ← Back to All IPOs
        </a>

        {/* COMPANY HEADER */}

        <section className="research-header">

          <div>

            <p className="section-tag">
              FINTREX VENTURE IPO RESEARCH
            </p>

            <h1>{ipo.company_name}</h1>

            <p style={{ textTransform: "capitalize" }}>
              {ipo.segment} IPO • {ipo.status}
            </p>

          </div>

          <div className="research-rating">

            <p>FINTREX RATING</p>

            <h2 className={`grade ${currentRating?.color || ""}`}>
              {currentRating?.grade || "Pending"}
            </h2>

            <p>
              {currentRating?.label || "Under Review"}
            </p>

          </div>

        </section>

        {ratingError && (

          <section className="research-summary">

            <p style={{ color: "#fbbf24" }}>
              Published rating information is
              temporarily unavailable.
            </p>

          </section>

        )}

        {/* APPROVED RATING DETAILS */}

        <section className="research-summary">

          <p className="section-tag">
            FINTREX VENTURE RATING ASSESSMENT
          </p>

          <h2>IPO Rating Overview</h2>

          <div className="research-grid">

            <div className="research-stat">

              <p>Approved Rating</p>

              <h3 className={`grade ${currentRating?.color || ""}`}>
                {currentRating?.grade || "Pending"}
              </h3>

            </div>

            <div className="research-stat">

              <p>Calculated Research Score</p>

              <h3>
                {formatScore(approvedRating?.published_score)}
              </h3>

            </div>

            <div className="research-stat">

              <p>Rating Source</p>

              <h3>{ratingSource}</h3>

            </div>

            <div className="research-stat">

              <p>Published On</p>

              <h3>
                {approvedRating?.published_at
                  ? formatDate(approvedRating.published_at)
                  : "Pending"}
              </h3>

            </div>

          </div>

          <p style={{
            marginTop: 20,
            fontSize: 13,
            color: "#94a3b8",
          }}>

            The calculated score may differ from
            the expert-assigned rating grade.
            Fintrex Venture grades are internal
            research assessments, not credit ratings.

          </p>

        </section>

        {/* IPO OVERVIEW */}

        <h2 className="research-heading">
          IPO Overview
        </h2>

        <div className="research-grid">

          <div className="research-stat">

            <p>Price Band</p>

            <h3>
              {ipo.price_band || "To be announced"}
            </h3>

          </div>

          <div className="research-stat">

            <p>Issue Size</p>

            <h3>
              {ipo.issue_size || "To be announced"}
            </h3>

          </div>

          <div className="research-stat">

            <p>Lot Size</p>

            <h3>
              {ipo.lot_size
                ? `${ipo.lot_size} Shares`
                : "To be announced"}
            </h3>

          </div>

          <div className="research-stat">

            <p>IPO Category</p>

            <h3>{ipo.segment}</h3>

          </div>

          <div className="research-stat">

            <p>Opening Date</p>

            <h3>{formatDate(ipo.open_date)}</h3>

          </div>

          <div className="research-stat">

            <p>Closing Date</p>

            <h3>{formatDate(ipo.close_date)}</h3>

          </div>

          <div className="research-stat">

            <p>Listing Date</p>

            <h3>{formatDate(ipo.listing_date)}</h3>

          </div>

          <div className="research-stat">

            <p>IPO Status</p>

            <h3 style={{ textTransform: "capitalize" }}>
              {ipo.status}
            </h3>

          </div>

        </div>

        {/* FREE PUBLIC RESEARCH */}

        <section className="research-summary">

          <p className="section-tag">
            FREE RESEARCH
          </p>

          <h2>IPO Research Summary</h2>

          <p style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            lineHeight: 1.9,
          }}>

            {ratingError
              ? "Research summary is temporarily unavailable."
              : approvedRating?.public_summary ||
                "Approved research summary will be available soon."}

          </p>

        </section>

        {/* PREMIUM RESEARCH ACCESS */}

        <section className="premium-research-card">

          <p className="section-tag">
            FINTREX VENTURE PREMIUM
          </p>

          <h2>Detailed IPO Research Report</h2>

          {membershipError ? (

            <p style={{ color: "#fbbf24" }}>

              Unable to verify your membership.
              Please refresh the page and try again.

            </p>

          ) : hasPremiumAccess ? (

            <>

              <div style={{
                background: "#064e3b",
                color: "#6ee7b7",
                padding: 18,
                borderRadius: 10,
                margin: "20px 0",
              }}>

                <h3>Premium Research Access</h3>

                <p>Membership: {membership}</p>

              </div>

              {premiumReportError ? (

                <p style={{ color: "#fbbf24" }}>

                  Unable to load the research report.
                  Please try again later.

                </p>

              ) : premiumReport.trim() ? (

                <div style={{
                  background: "#0f172a",
                  padding: 25,
                  borderRadius: 12,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  lineHeight: 1.9,
                  color: "#e2e8f0",
                }}>

                  {premiumReport}

                </div>

              ) : (

                <div style={{
                  padding: 25,
                  textAlign: "center",
                }}>

                  <h3>Research Under Preparation</h3>

                  <p>

                    The detailed research report for this
                    IPO is not currently available.

                  </p>

                </div>

              )}

            </>

          ) : (

            <>

              <p>

                Unlock detailed IPO research with
                Fintrex Venture Premium Membership.

              </p>

              <div className="locked-research">

                {premiumFeatures.map((feature) => (

                  <div key={feature}>
                    🔒 {feature}
                  </div>

                ))}

              </div>

              <div style={{
                marginTop: 30,
                padding: 25,
                border: "1px solid #927b45",
                borderRadius: 12,
                textAlign: "center",
              }}>

                <h3 style={{ color: "#eac77e" }}>
                  Unlock Premium Research
                </h3>

                <h2 style={{ marginTop: 20 }}>
                  ₹99 / Month
                </h2>

                <h3 style={{ marginTop: 10 }}>
                  ₹999 / Year
                </h3>

                <p style={{
                  color: "#34d399",
                  marginTop: 10,
                }}>
                  Save ₹189 with annual membership
                </p>

                <a
                  href="/membership"
                  className="primary-btn"
                  style={{
                    display: "inline-block",
                    marginTop: 20,
                  }}
                >
                  View Membership Plans →
                </a>

                {(!user || authError) && (

                  <p style={{ marginTop: 20 }}>

                    Already a member?{" "}

                    <a
                      href="/login"
                      style={{ color: "#34d399" }}
                    >
                      Sign In
                    </a>

                  </p>

                )}

              </div>

            </>

          )}

        </section>

        {/* RESEARCH METHODOLOGY */}

        <section className="research-summary">

          <p className="section-tag">
            RESEARCH METHODOLOGY
          </p>

          <h2>How We Assess IPOs</h2>

          <div className="research-grid">

            {[
              ["Financial Strength", "25%"],
              ["IPO Valuation", "25%"],
              ["Market Demand", "20%"],
              ["GMP and Listing Outlook", "15%"],
              ["Business Growth", "10%"],
              ["Management and Governance", "5%"],
            ].map(([label, weight]) => (

              <div
                className="research-stat"
                key={label}
              >

                <p>{label}</p>

                <h3 style={{ color: "#34d399" }}>
                  {weight}
                </h3>

              </div>

            ))}

          </div>

          <p style={{ marginTop: 20 }}>

            Our experimental scoring methodology
            combines quantitative analysis and expert
            assessment. It has not been backtested.

          </p>

          <a
            href="/#methodology"
            className="research-link"
            style={{ color: "#34d399" }}
          >

            Understand Our Rating System →

          </a>

        </section>

        {/* RISK DISCLOSURE */}

        <section className="research-summary">

          <p className="section-tag">
            IMPORTANT RISK DISCLOSURE
          </p>

          <h2>Investment Risks</h2>

          <p style={{ lineHeight: 1.9 }}>

            IPO investments are subject to market risks.
            Grey market premiums are unofficial and
            may change significantly before listing.
            Research ratings do not guarantee listing
            gains or future investment returns.

            Investors should independently review
            official offer documents and relevant
            risk factors before making investment
            decisions.

          </p>

        </section>

      </div>

      {/* FOOTER */}

      <SiteFooter />

    </main>

  );

}
