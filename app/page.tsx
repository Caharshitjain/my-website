import ContactForm from "./contact/ContactForm";
import { createClient } from "@/lib/supabase/server";
import IPOFilters from "./IPOFilters";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
export default async function Home() {

  const supabase = await createClient();

  // LOAD PUBLISHED IPO RECORDS

  const { data: ipos, error } = await supabase
    .from("ipos")
    .select("id, company_name, segment, price_band, status")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  // LOAD APPROVED PUBLIC RATINGS

  const {
    data: publicRatings,
    error: ratingError,
  } = await supabase
    .from("ipo_public_ratings")
    .select(`
      ipo_id,
      published_rating,
      published_score,
      rating_source,
      public_summary,
      published_at
    `)
    .eq("is_published", true);

  // CONNECT IPO RECORDS WITH APPROVED RATINGS

  const ratingMap = new Map(
    (publicRatings || []).map((rating) => [
      rating.ipo_id,
      rating,
    ])
  );

  const publishedIPOs = (ipos || []).map((ipo) => {

    const approvedRating = ratingError
      ? undefined
      : ratingMap.get(ipo.id);

    return {
      ...ipo,

      rating:
        approvedRating?.published_rating || "Pending",

      published_score:
        approvedRating?.published_score ?? null,

      rating_source:
        approvedRating?.rating_source || null,

      public_summary:
        approvedRating?.public_summary || "",

      published_at:
        approvedRating?.published_at || null,
    };

  });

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

  return (

    <main className="ipo-home">

      {/* NAVIGATION */}

<SiteHeader />


      {/* HERO SECTION */}

  <section className="fv-hero" id="home">

  <div className="fv-hero-grid">

    <div className="fv-hero-content">

      <p className="fv-hero-tagline">
        MAINBOARD & SME IPO RESEARCH
      </p>

      <h1>
        Research Smarter.
        <br />
        <span>Invest Informed.</span>
      </h1>

      <p className="fv-hero-description">
        Make informed IPO decisions through
        structured ratings, financial analysis
        and detailed research insights.
      </p>

      <div className="fv-hero-buttons">

        <a href="#ipos" className="fv-hero-primary">
          Explore IPO Ratings →
        </a>

        <a href="/membership" className="fv-hero-secondary">
          Premium Research
        </a>

      </div>

    </div>

    <div className="fv-hero-rating-card">

      <p className="fv-hero-card-label">
        FINTREX VENTURE RATING FRAMEWORK
      </p>

      <div className="fv-hero-rating">
        AA+
      </div>

      <h3>Exceptional</h3>

      <p className="fv-hero-rating-note">
        Illustrative Rating Grade
      </p>

      <div className="fv-hero-parameters">

        {[
          { name: "Financial Strength", weight: 25 },
          { name: "IPO Valuation", weight: 25 },
          { name: "Market Demand", weight: 20 },
          { name: "GMP & Listing Outlook", weight: 15 },
          { name: "Business Growth", weight: 10 },
          { name: "Management & Governance", weight: 5 },
        ].map((item) => (

          <div
            className="fv-hero-parameter"
            key={item.name}
          >

            <div className="fv-hero-parameter-label">
              <span>{item.name}</span>
              <strong>{item.weight}%</strong>
            </div>

            <div className="fv-hero-progress">
              <div
                style={{ width: `${item.weight}%` }}
              />
            </div>

          </div>

        ))}

      </div>

    </div>

  </div>

  <div className="fv-hero-stats">

    {[
      { value: "7", label: "Rating Grades" },
      { value: "6", label: "Rating Parameters" },
      { value: "2", label: "IPO Segments" },
      { value: "₹99", label: "Monthly Premium" },
    ].map((item) => (

      <div className="fv-hero-stat" key={item.label}>
        <strong>{item.value}</strong>
        <span>{item.label}</span>
      </div>

    ))}

  </div>

</section>

      {/* MARKET OVERVIEW */}

      <section className="fv-market-overview">

  <div className="fv-market-heading">

    <p>IPO MARKET SNAPSHOT</p>

    <h2>Market Overview</h2>

    <span>
      Track Mainboard and SME IPO opportunities.
    </span>

  </div>

  <div className="fv-market-grid">

    {[
      {
        label: "Total Published IPOs",
        value: publishedIPOs.length,
        description: "Mainboard & SME",
        color: "green",
      },
      {
        label: "Open IPOs",
        value: publishedIPOs.filter(
          (ipo) => ipo.status === "open"
        ).length,
        description: "Open for subscription",
        color: "green",
      },
      {
        label: "Upcoming IPOs",
        value: publishedIPOs.filter(
          (ipo) => ipo.status === "upcoming"
        ).length,
        description: "Awaiting subscription",
        color: "blue",
      },
      {
        label: "Rated IPOs",
        value: publishedIPOs.filter(
          (ipo) =>
            ratings.some(
              (r) => r.grade === ipo.rating
            )
        ).length,
        description: "Published Fintrex ratings",
        color: "purple",
      },
    ].map((item) => (

      <div
        className="fv-market-card"
        data-color={item.color}
        key={item.label}
      >

        <p>{item.label}</p>

        <h3>{error ? "—" : item.value}</h3>

        <span>{item.description}</span>

      </div>

    ))}

  </div>

  {error && (
    <p className="fv-market-error">
      IPO statistics are temporarily unavailable.
    </p>
  )}

</section>

      {/* PUBLIC IPO RATINGS */}

      <section className="ipo-section" id="ipos">

        <p className="section-tag">
          MARKET OPPORTUNITIES
        </p>

        <h2>Latest IPO Ratings</h2>

        <p>
          Explore upcoming, open, closed and listed IPOs.
        </p>

        {ratingError && (

          <p style={{
            color: "#fbbf24",
            marginTop: 15,
          }}>
            Published ratings are temporarily unavailable.
          </p>

        )}

        <IPOFilters
          ipos={publishedIPOs}
          ratings={ratings}
          hasError={!!error}
        />

      </section>

      {/* RATING METHODOLOGY */}
<section
  className="fv-methodology"
  id="methodology"
>

  <div className="fv-methodology-container">

    <p className="fv-methodology-tag">
      FINTREX RESEARCH FRAMEWORK
    </p>

    <h2>Understand Our IPO Ratings</h2>

    <p className="fv-methodology-description">
      Quantitative financial analysis combined
      with independent expert assessment.
    </p>

    {/* RESEARCH WEIGHTAGE */}

    <div className="fv-weightage-card">

      <h3>Research Parameters</h3>

      <p>
        Six parameters used in our quantitative
        IPO assessment.
      </p>

      {[
        {
          name: "Financial Strength",
          weight: 25,
        },
        {
          name: "IPO Valuation",
          weight: 25,
        },
        {
          name: "Market Demand",
          weight: 20,
        },
        {
          name: "GMP & Listing Outlook",
          weight: 15,
        },
        {
          name: "Business Growth",
          weight: 10,
        },
        {
          name: "Management & Governance",
          weight: 5,
        },
      ].map((item) => (

        <div
          className="fv-weightage-item"
          key={item.name}
        >

          <div className="fv-weightage-label">

            <span>{item.name}</span>

            <strong>{item.weight}%</strong>

          </div>

          <div
            className="fv-weightage-track"
            aria-hidden="true"
          >

            <div
              className="fv-weightage-fill"
              style={{
                width: `${item.weight}%`,
              }}
            />

          </div>

        </div>

      ))}

      <div className="fv-weightage-total">

        <strong>Total Weightage</strong>

        <strong>100%</strong>

      </div>

    </div>

    {/* RATING SCALE */}

    <h3 className="fv-rating-scale-heading">
      Fintrex Rating Scale
    </h3>

    <div className="fv-methodology-grid">

      {ratings.map((rating) => (

        <div
          className="fv-methodology-card"
          key={rating.grade}
        >

          <h3
            className="fv-methodology-grade"
            data-rating={rating.grade}
          >
            {rating.grade}
          </h3>

          <p>{rating.label}</p>

        </div>

      ))}

    </div>

    {/* RISK DISCLOSURE */}

    <div className="fv-methodology-disclosure">

      <h4>Important Disclosure</h4>

      <p>
        These are internal research grades, not credit
        ratings or guaranteed investment returns.
        The scoring methodology is experimental
        and has not been backtested.
      </p>

      <p>
        Expert assessments may differ from calculated
        scores. Grey market premiums are unofficial
        indicators and may be unreliable.
        All IPO investments involve market risk.
      </p>

    </div>

  </div>

</section>

      {/* PREMIUM RESEARCH */}

      <section className="fv-premium" id="premium">

  <div className="fv-premium-container">

    <div className="fv-premium-heading">

      <p className="fv-premium-tag">
        FINTREX VENTURE PREMIUM
      </p>

      <h2>
        Go Beyond Basic <span>IPO Ratings</span>
      </h2>

      <p className="fv-premium-description">
        Explore detailed financial research,
        valuation insights and IPO risk assessments.
      </p>

    </div>

    {/* PREMIUM RESEARCH FEATURES */}

    <div className="fv-premium-grid">

      {[
        {
          number: "01",
          title: "Financial Analysis",
          description:
            "Revenue, profitability, EPS, debt, cash flow and key financial ratios.",
        },
        {
          number: "02",
          title: "IPO Valuation",
          description:
            "P/E ratio, peer comparison, issue pricing and valuation assessment.",
        },
        {
          number: "03",
          title: "Listing Gain Outlook",
          description:
            "Market sentiment, subscription trends, GMP and potential listing risks.",
        },
        {
          number: "04",
          title: "Expert Research",
          description:
            "Detailed financial assessment, business analysis and independent review.",
        },
      ].map((item) => (

        <div
          className="fv-premium-feature"
          key={item.number}
        >

          <span className="fv-premium-number">
            {item.number}
          </span>

          <h3>{item.title}</h3>

          <p>{item.description}</p>

        </div>

      ))}

    </div>

    {/* MEMBERSHIP PRICING */}

    <div className="fv-premium-pricing">

      <p className="fv-premium-tag">
        PREMIUM MEMBERSHIP
      </p>

      <h3>Detailed Research. Affordable Pricing.</h3>

      <div className="fv-premium-plans">

        <div className="fv-premium-plan">

          <p>Monthly Membership</p>

          <h4>₹99</h4>

          <span>Per month</span>

        </div>

        <div className="fv-premium-plan fv-premium-annual">

          <span className="fv-premium-best-value">
            BEST VALUE
          </span>

          <p>Annual Membership</p>

          <h4>₹999</h4>

          <span>Per year</span>

          <div className="fv-premium-saving">
            Save ₹189 annually (15.91%)
          </div>

        </div>

      </div>

      <div className="fv-premium-buttons">

        <a
          href="/membership"
          className="fv-premium-primary"
        >
          Explore Membership Plans →
        </a>

        <a
          href="/register"
          className="fv-premium-secondary"
        >
          Create Free Account →
        </a>

      </div>

      <p className="fv-premium-note">
        Paid memberships are coming soon.
        Free basic IPO ratings remain available.
      </p>

    </div>

  </div>

</section>

      {/* CONTACT */}

<section className="fv-contact" id="contact">

  <div className="fv-contact-container">

    <div className="fv-contact-icon" aria-hidden="true">
      ✉
    </div>

    <p className="fv-contact-tag">
      GET IN TOUCH
    </p>

    <h2>Connect with Fintrex Venture</h2>

    <p className="fv-contact-description">
      Have questions about IPO research,
      membership plans or our rating methodology?
      We are here to help.
    </p>

    <ContactForm />

    <p className="fv-contact-support">
      Research Enquiries · Membership Support ·
      General Assistance
    </p>

  </div>

</section>

      {/* FOOTER */}

      <SiteFooter />
    </main>

  );

}
