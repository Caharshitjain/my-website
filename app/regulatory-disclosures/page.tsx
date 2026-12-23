import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Regulatory Disclosures | Fintrex Venture",
  description:
    "Rating methodology, regulatory status and research disclosures.",
  robots: {
    index: false,
    follow: false,
  },
};

const methodology = [
  { name: "Financial Strength", weight: 25 },
  { name: "IPO Valuation", weight: 25 },
  { name: "Market Demand", weight: 20 },
  { name: "GMP & Listing Outlook", weight: 15 },
  { name: "Business Growth", weight: 10 },
  { name: "Management & Governance", weight: 5 },
];

const sections = [
  {
    title: "3. Research Methodology Limitations",
    content: [
      "The rating methodology is an internal research framework and does not guarantee investment performance.",
      "The methodology has not been independently validated or comprehensively backtested.",
      "Expert assessments may differ from calculated ratings. Material differences should be explained in the relevant research report.",
    ],
  },
  {
    title: "4. Financial Interest and Securities Holdings",
    content: [
      "Applicable disclosures regarding financial interests, securities holdings and beneficial ownership will be provided in individual research reports before commercial launch.",
      "The absence of a disclosure in this draft must not be interpreted as confirmation that no financial interest exists.",
    ],
  },
  {
    title: "5. Compensation and Business Relationships",
    content: [
      "Applicable disclosures regarding compensation, issuer relationships, professional engagements and other commercial arrangements will be finalized before research services are launched.",
    ],
  },
  {
    title: "6. Research Independence",
    content: [
      "Fintrex Venture intends to establish appropriate procedures for objective research, conflict identification and research approval.",
      "The final research independence policy remains subject to regulatory and operational review.",
    ],
  },
  {
    title: "7. Sources of Information",
    content: [
      "Research may be based on offer documents, financial statements, stock exchange disclosures, subscription data and other available information.",
      "Grey Market Premium is an unofficial indicator and does not guarantee listing performance.",
    ],
  },
  {
    title: "8. Artificial Intelligence",
    content: [
      "AI-based research functionality is not currently enabled.",
      "If introduced, applicable disclosures, verification procedures and accountability requirements will be addressed before activation.",
    ],
  },
  {
    title: "9. Regulatory Status",
    content: [
      "SEBI registration applicability is currently under review.",
      "Fintrex Venture does not represent itself as a SEBI-registered Research Analyst or Investment Adviser.",
      "Regulated research services will not be launched until applicable regulatory requirements have been addressed.",
    ],
  },
  {
    title: "10. Grievance Redressal",
    content: [
      "Formal grievance redressal procedures and applicable regulatory escalation mechanisms will be finalized before commercial launch.",
    ],
  },
];

export default function RegulatoryDisclosuresPage() {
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

            <h1>Regulatory Disclosures</h1>

            <p>
              Fintrex Venture – IPO Research & Ratings
            </p>

          </div>

          <div className="fv-legal-notice">
            Pre-launch draft. SEBI registration
            applicability and final regulatory
            disclosures are under review.
          </div>

          <article className="fv-legal-section">

            <h2>1. Rating Methodology</h2>

            <p>
              Fintrex Venture uses a weighted internal
              IPO evaluation framework.
            </p>

            {methodology.map((item) => (
              <div
                key={item.name}
                style={{ marginBottom: "18px" }}
              >

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "8px",
                  }}
                >
                  <span>{item.name}</span>

                  <strong style={{ color: "#34d399" }}>
                    {item.weight}%
                  </strong>

                </div>

                <div
                  style={{
                    background: "#263449",
                    height: "8px",
                    borderRadius: "8px",
                    overflow: "hidden",
                  }}
                >

                  <div
                    style={{
                      width: `${item.weight}%`,
                      height: "100%",
                      background: "#10b981",
                    }}
                  />

                </div>

              </div>
            ))}

            <p>
              <strong>Total Weightage: 100%</strong>
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>2. Rating Classification</h2>

            <p>AA+ : Exceptional (90–100)</p>
            <p>AA : Very Strong (80 to below 90)</p>
            <p>A : Strong (70 to below 80)</p>
            <p>BB+ : Above Average (60 to below 70)</p>
            <p>BB : Moderate (50 to below 60)</p>
            <p>B : Weak (40 to below 50)</p>
            <p>C : High Risk (Below 40)</p>

            <p>
              These grades are internal IPO research
              assessments and are not credit ratings.
            </p>

          </article>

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

            <h2>11. Contact Information</h2>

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

              <Link href="/risk-disclaimer">
                Read Investment Risk Disclaimer →
              </Link>

            </div>

          </article>

        </div>

      </section>

      <SiteFooter />

    </main>
  );
}