import Link from "next/link";
import MembershipStatus from "./MembershipStatus";
import { getMembership } from "./getMembership";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

const plans = [
  {
    code: "free",
    name: "Free",
    price: "₹0",
    duration: "Free access",
    description: "For investors exploring IPO opportunities.",
    features: [
      "Basic IPO ratings",
      "Mainboard and SME IPO coverage",
      "IPO information",
      "Basic research summary",
      "IPO rating methodology",
    ],
    premium: false,
    featured: false,
  },
  {
    code: "monthly",
    name: "Monthly Premium",
    price: "₹99",
    duration: "Per month",
    description: "For investors seeking detailed IPO research.",
    features: [
      "All Free plan features",
      "Detailed IPO research reports",
      "Financial performance analysis",
      "IPO valuation analysis",
      "Business and growth analysis",
      "Risk assessment",
      "Listing outlook",
    ],
    premium: true,
    featured: false,
  },
  {
    code: "annual",
    name: "Annual Premium",
    price: "₹999",
    duration: "Per year",
    description: "For investors seeking year-round IPO research.",
    features: [
      "All Monthly Premium features",
      "12 months of premium access",
      "Save ₹189 compared to monthly pricing",
      "Effective monthly cost of ₹83.25",
    ],
    premium: true,
    featured: true,
  },
];

const comparison = [
  ["Basic IPO Ratings", true, true, true],
  ["Mainboard IPO Coverage", true, true, true],
  ["SME IPO Coverage", true, true, true],
  ["Basic Research Summary", true, true, true],
  ["Detailed Research Reports", false, true, true],
  ["Financial Analysis", false, true, true],
  ["Valuation Analysis", false, true, true],
  ["Business Growth Analysis", false, true, true],
  ["Risk Assessment", false, true, true],
  ["Listing Outlook", false, true, true],
];

const faqs = [
  {
    question: "What is Fintrex Venture Premium?",
    answer:
      "Premium membership provides access to published detailed IPO research reports, financial analysis, valuation analysis and risk assessments.",
  },
  {
    question: "Can I access IPO ratings for free?",
    answer:
      "Yes. Basic IPO ratings and publicly available IPO information are accessible under the Free plan.",
  },
  {
    question: "What is the difference between Monthly and Annual Premium?",
    answer:
      "Both plans offer the same premium research features. Annual Premium provides 12 months of access and saves ₹189 compared with 12 monthly payments.",
  },
  {
    question: "Does Fintrex Venture guarantee listing gains?",
    answer:
      "No. IPO ratings and research are analytical opinions. Listing performance and investment returns are not guaranteed.",
  },
  {
    question: "How can I purchase a premium membership?",
    answer:
      "Online membership purchases will become available once our payment gateway integration is completed.",
  },
  {
    question: "Can I view my payment history?",
    answer:
      "Registered customers can view their payment orders and transaction history through their account dashboard.",
  },
];

export default async function MembershipPage() {

  const currentMembership = await getMembership();

  const currentPlan = currentMembership.plan;

  function getButtonLabel(planCode: string) {

    if (currentPlan === "staff") {
      return "Coming Soon";
    }

    if (currentPlan === "error") {
      return "Currently Unavailable";
    }

    if (currentPlan === planCode) {
      return planCode === "monthly"
        ? "Renew Monthly"
        : "Renew Annual";
    }

    if (planCode === "annual") {
      return "Upgrade to Annual";
    }

    if (currentPlan === "annual") {
      return "Choose Monthly";
    }

    return "Upgrade to Monthly";

  }

  return (

    <main className="fv-pricing-page">

      {/* COMMON WEBSITE HEADER */}

      <SiteHeader />

      {/* MEMBERSHIP HERO SECTION */}

      <section className="fv-pricing-hero">

        <span className="fv-pricing-eyebrow">
          IPO RESEARCH MEMBERSHIP
        </span>

        <h1>

          Research More.

          <br />

          <span>Invest Informed.</span>

        </h1>

        <p>

          Access structured IPO research, financial
          insights and independent analytical opinions.
          Choose the membership that suits your needs.

        </p>

      </section>

      {/* CURRENT MEMBERSHIP STATUS */}

      <MembershipStatus
        membership={currentMembership}
      />

      {/* MEMBERSHIP PRICING CARDS */}

      <section className="fv-pricing-grid">

        {plans.map((plan) => (

          <article

            key={plan.name}

            className={
              plan.featured
                ? "fv-pricing-card fv-pricing-featured"
                : "fv-pricing-card"
            }

          >

            {/* BEST VALUE BADGE */}

            {plan.featured && (

              <div className="fv-pricing-tag">

                BEST VALUE

              </div>

            )}

            {/* CURRENT PLAN BADGE */}

            {currentPlan === plan.code && (

              <div className="fv-current-plan-tag">

                ✓ CURRENT PLAN

              </div>

            )}

            {/* PLAN DETAILS */}

            <h2>{plan.name}</h2>

            <p className="fv-pricing-description">

              {plan.description}

            </p>

            <div className="fv-pricing-amount">

              {plan.price}

            </div>

            <p className="fv-pricing-duration">

              {plan.duration}

            </p>

            {plan.featured && (

              <p className="fv-pricing-saving">

                Save 15.91% annually

              </p>

            )}

            <div className="fv-pricing-divider" />

            {/* MEMBERSHIP FEATURES */}

            <ul className="fv-pricing-features">

              {plan.features.map((feature) => (

                <li key={feature}>

                  <span>✓</span>

                  {feature}

                </li>

              ))}

            </ul>

            {/* MEMBERSHIP ACTION BUTTONS */}

            {plan.premium ? (

              currentPlan === "guest" ? (

                <Link
                  href="/login"
                  className="fv-pricing-button"
                >

                  Sign In to Continue

                </Link>

              ) : (

                <button
                  type="button"
                  disabled
                  className="fv-pricing-disabled"
                >

                  {getButtonLabel(plan.code)}

                </button>

              )

            ) : (

              <Link
                href="/#ipos"
                className="fv-pricing-button"
              >

                Explore IPO Ratings

              </Link>

            )}

          </article>

        ))}

      </section>

      {/* PAYMENT AVAILABILITY NOTICE */}

      <p className="fv-pricing-notice">

        Online premium purchases are currently unavailable.
        Applicable taxes and renewal terms will be
        confirmed before purchases open.

      </p>

      {/* MEMBERSHIP COMPARISON TABLE */}

      <section className="fv-pricing-section">

        <h2>Compare Membership Plans</h2>

        <p>

          Find the right level of research access.

        </p>

        <div className="fv-pricing-table-wrapper">

          <table className="fv-pricing-table">

            <thead>

              <tr>

                <th>Features</th>

                <th>Free</th>

                <th>Monthly</th>

                <th>Annual</th>

              </tr>

            </thead>

            <tbody>

              {comparison.map((row) => (

                <tr key={String(row[0])}>

                  <td>{row[0]}</td>

                  {row.slice(1).map((value, index) => (

                    <td

                      key={index}

                      className={
                        value
                          ? "fv-feature-yes"
                          : "fv-feature-no"
                      }

                    >

                      {value ? "✓" : "—"}

                    </td>

                  ))}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}

      <section className="fv-pricing-section">

        <h2>Frequently Asked Questions</h2>

        <div className="fv-pricing-faq">

          {faqs.map((faq) => (

            <details key={faq.question}>

              <summary>

                {faq.question}

              </summary>

              <p>

                {faq.answer}

              </p>

            </details>

          ))}

        </div>

      </section>

      {/* MEMBERSHIP RISK DISCLOSURE */}

      <section className="fv-pricing-disclaimer">

        <h3>Important Risk Disclosure</h3>

        <p>

          Investments in securities markets are subject
          to market risks. IPO ratings and research
          published on Fintrex Venture do not guarantee
          allotment, listing gains or investment returns.
          Investors should review the relevant offer
          documents and make informed decisions.

        </p>

      </section>

      {/* COMMON PROFESSIONAL FOOTER */}

      <SiteFooter />

    </main>

  );

}