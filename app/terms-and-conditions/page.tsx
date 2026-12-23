import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms and Conditions | Fintrex Venture",
  description:
    "Terms and conditions governing the use of Fintrex Venture.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TermsAndConditionsPage() {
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

            <h1>Terms and Conditions</h1>

            <p>
              Fintrex Venture – IPO Research & Ratings
            </p>

          </div>

          <div className="fv-legal-notice">
            Terms and Conditions are currently under
            preparation and subject to final legal review.
          </div>

          <article className="fv-legal-section">

            <h2>Terms of Use</h2>

            <p>
              Final approved terms and conditions
              will be published before the commercial
              launch of Fintrex Venture.
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>Contact Information</h2>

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