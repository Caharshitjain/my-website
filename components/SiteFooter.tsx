import Link from "next/link";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="fv-footer">
      <div className="fv-footer-container">
        <div className="fv-footer-grid">

          {/* BRAND INFORMATION */}

          <div className="fv-footer-brand">
            <Link href="/" className="fv-footer-brand-link">
              <div className="fv-footer-logo">FV</div>

              <div>
                <h2>FINTREX VENTURE</h2>
                <p>IPO RESEARCH & RATINGS</p>
              </div>
            </Link>

            <p className="fv-footer-description">
              Structured IPO research, financial analysis
              and rating insights for Mainboard and SME IPOs.
            </p>

            <p className="fv-footer-tagline">
              Research Better. Invest Smarter.
            </p>
          </div>

          {/* QUICK LINKS */}

          <div className="fv-footer-column">
            <h3>Quick Links</h3>

            <Link href="/">Home</Link>

            <Link href="/#ipos">IPO Ratings</Link>

            <Link href="/#methodology">
              Rating Methodology
            </Link>

            <Link href="/membership">
              Premium Membership
            </Link>
          </div>

          {/* MEMBER SERVICES */}

          <div className="fv-footer-column">
            <h3>Member Services</h3>

            <Link href="/login">Login</Link>

            <Link href="/register">Create Account</Link>

            <Link href="/dashboard">My Dashboard</Link>

            <Link href="/#contact">Contact Us</Link>
          </div>

          {/* LEGAL AND COMPLIANCE */}

          <div className="fv-footer-column">
            <h3>Legal & Compliance</h3>

            <Link href="/privacy-policy">
              Privacy Policy
            </Link>

            <Link href="/terms-and-conditions">
              Terms & Conditions
            </Link>

            <Link href="/refund-policy">
              Refund & Cancellation Policy
            </Link>

            <Link href="/risk-disclaimer">
              Investment Risk Disclaimer
            </Link>

            <Link href="/regulatory-disclosures">
              Regulatory Disclosures
            </Link>
          </div>

        </div>

        {/* RISK DISCLAIMER */}

        <div
          id="risk-disclaimer"
          className="fv-footer-disclaimer"
        >
          <h3>Investment Risk Disclaimer</h3>

          <p>
            Investments in securities markets are subject
            to market risks. Read all relevant offer
            documents carefully before investing.
          </p>

          <p>
            IPO ratings and research assessments do not
            guarantee investment returns, allotment
            or listing gains.
          </p>

          <p>
            Grey Market Premium (GMP) is an unofficial
            market indicator and may not reflect actual
            listing performance.
          </p>

          <p>
            Fintrex Venture uses an internal IPO research
            methodology. Its research grades are not
            credit ratings.
          </p>

          <p>
            SEBI registration applicability is currently
            under review. Fintrex Venture does not represent
            itself as a SEBI-registered Research Analyst
            or Investment Adviser.
          </p>

          <Link
            href="/risk-disclaimer"
            className="fv-footer-disclaimer-link"
          >
            Read Full Risk Disclaimer →
          </Link>
        </div>

        {/* COPYRIGHT */}

        <div className="fv-footer-bottom">
          <p>
            © {currentYear} Fintrex Venture.
            All rights reserved.
          </p>

          <p>IPO Research & Ratings | India</p>
        </div>

      </div>
    </footer>
  );
}