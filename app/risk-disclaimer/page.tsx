import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Investment Risk Disclaimer | Fintrex Venture",
  description:
    "Important investment risks and IPO research disclosures.",
  robots: {
    index: false,
    follow: false,
  },
};

const sections = [
  {
    title: "1. Investment Risk",
    content: [
      "Investments in securities markets are subject to market risks. Investors should read all relevant offer documents carefully before investing.",
      "IPO investments may result in partial or complete loss of invested capital.",
    ],
  },
  {
    title: "2. IPO Ratings and Research",
    content: [
      "Fintrex Venture uses an internal IPO evaluation methodology covering financial strength, valuation, market demand, listing outlook, business growth and management governance.",
      "The ratings AA+, AA, A, BB+, BB, B and C represent internal research assessments and are not credit ratings.",
      "Ratings may change based on updated information and market conditions.",
    ],
  },
  {
    title: "3. No Guaranteed Returns",
    content: [
      "IPO ratings, research reports and financial projections do not guarantee investment returns, allotment or listing gains.",
      "Actual investment performance may differ materially from research estimates.",
    ],
  },
  {
    title: "4. Grey Market Premium",
    content: [
      "Grey Market Premium (GMP) is an unofficial market indicator and is not an official stock exchange price.",
      "GMP may be volatile, unreliable or subject to manipulation.",
      "A positive GMP does not guarantee a positive listing return.",
    ],
  },
  {
    title: "5. SME IPO Risks",
    content: [
      "SME IPOs may involve additional liquidity, volatility, business concentration and market risks.",
      "Investors may experience difficulty selling securities at their desired price.",
    ],
  },
  {
    title: "6. Accuracy of Information",
    content: [
      "Research may rely on publicly available offer documents, financial statements, exchange disclosures and other information sources.",
      "Information may contain errors, omissions or delays.",
      "Investors should independently verify material information before making investment decisions.",
    ],
  },
  {
    title: "7. Conflicts of Interest",
    content: [
      "Applicable disclosures concerning financial interests, holdings, compensation, business relationships and other conflicts of interest will be finalized before research services are commercially launched.",
    ],
  },
  {
    title: "8. Regulatory Status",
    content: [
      "The applicability of SEBI registration and other regulatory requirements is currently under review.",
      "Fintrex Venture does not represent itself as a SEBI-registered Research Analyst or Investment Adviser.",
      "Commercial research services will not be activated until applicable regulatory requirements have been addressed.",
    ],
  },
  {
    title: "9. Independent Investment Decisions",
    content: [
      "Investors should consider their financial circumstances, investment objectives and risk tolerance.",
      "Where appropriate, investors should seek assistance from a suitably qualified and registered investment professional.",
    ],
  },
];

export default function RiskDisclaimerPage() {
  return (
    <main className="ipo-home">

      <SiteHeader />

      <section className="fv-legal-page">

        <div className="fv-legal-container">

          <Link href="/" className="fv-legal-back">
            ← Back to Homepage
          </Link>

          <div className="fv-legal-header">

            <p className="fv-legal-tag">
              LEGAL & COMPLIANCE
            </p>

            <h1>Investment Risk Disclaimer</h1>

            <p>
              Fintrex Venture – IPO Research & Ratings
            </p>

          </div>

          <div className="fv-legal-notice">
            Pre-launch draft. Subject to final legal
            and regulatory review.
          </div>

          {sections.map((section) => (
            <article
              key={section.title}
              className="fv-legal-section"
            >

              <h2>{section.title}</h2>

              {section.content.map((paragraph) => (
                <p key={paragraph}>
                  {paragraph}
                </p>
              ))}

            </article>
          ))}

          <article className="fv-legal-section">

            <h2>10. Contact Information</h2>

            <div className="fv-legal-contact">

              <h3>Fintrex Venture</h3>

              <p>
                Brooklyn Tower, Ahmedabad,
                Gujarat, India
              </p>

              <p>
                Proposed Email:
                support@fintrexventure.com
              </p>

              <Link href="/#contact">
                Contact Fintrex Venture →
              </Link>

            </div>

          </article>

        </div>

      </section>

      <SiteFooter />

    </main>
  );
}