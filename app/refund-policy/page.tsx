import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy | Fintrex Venture",
  description:
    "Refund and cancellation policy for Fintrex Venture membership services.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RefundPolicyPage() {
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

            <h1>Refund and Cancellation Policy</h1>

            <p>
              Fintrex Venture – IPO Research & Ratings
            </p>

          </div>

          <div className="fv-legal-notice">
            This policy is currently under preparation.
            Online payment services are not yet enabled.
          </div>

          <article className="fv-legal-section">

            <h2>1. Membership Plans</h2>

            <p>
              Free Membership – ₹0
            </p>

            <p>
              Monthly Premium Membership – ₹99 per month
            </p>

            <p>
              Annual Premium Membership – ₹999 per year
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>2. Refund Policy</h2>

            <p>
              Refund eligibility, applicable conditions
              and processing timelines will be published
              before online payments are enabled.
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>3. Cancellation Policy</h2>

            <p>
              Membership cancellation and renewal
              conditions are subject to final approval
              and will be published before commercial launch.
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>4. Failed and Duplicate Payments</h2>

            <p>
              Procedures for failed transactions,
              duplicate payments and payment disputes
              will be finalized before payment gateway
              activation.
            </p>

          </article>

          <article className="fv-legal-section">

            <h2>5. Contact and Support</h2>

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