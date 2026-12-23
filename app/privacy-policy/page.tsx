import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy | Fintrex Venture",
  description:
    "Learn how Fintrex Venture collects, uses and protects personal information.",
  robots: {
    index: false,
    follow: false,
  },
};

const sections = [
  {
    title: "1. Introduction",
    content: [
      "Fintrex Venture respects your privacy and is committed to the responsible handling of personal information.",
      "This Privacy Policy explains how information is collected, used, stored and disclosed when you access our website, create an account, submit an enquiry or use our IPO research and membership services.",
    ],
  },
  {
    title: "2. Information We Collect",
    content: [
      "Account information: Full name, email address, authentication credentials and account identifiers.",
      "Contact information: Name, email address, mobile number where voluntarily provided, enquiry category and correspondence.",
      "Membership information: Membership plan, account status, activation date and expiry date.",
      "Payment information: Once online payments are enabled, transaction identifiers, payment status, amount and payment method information may be processed.",
      "Technical information: IP address, browser information, device information, session identifiers and security logs may be collected through our website infrastructure.",
    ],
  },
  {
    title: "3. Purpose of Information Collection",
    content: [
      "To create and manage user accounts.",
      "To authenticate users and protect account access.",
      "To provide IPO research, ratings and membership services.",
      "To manage membership eligibility and subscription records.",
      "To respond to customer enquiries and support requests.",
      "To process payments and refunds when payment services are enabled.",
      "To prevent fraud, unauthorized access and misuse of our services.",
      "To comply with applicable legal and regulatory obligations.",
    ],
  },
  {
    title: "4. Consent and Lawful Processing",
    content: [
      "Personal information will be processed for specified purposes on the basis of consent or another lawful basis permitted under applicable law.",
      "Where processing requires consent, users will be provided with appropriate information before consent is obtained.",
      "Users may request withdrawal of consent. Withdrawal may affect services that require the relevant personal information.",
    ],
  },
  {
    title: "5. Cookies and Session Information",
    content: [
      "Our website uses essential cookies and similar technologies to maintain authentication, account sessions and website security.",
      "Users may manage cookies through their browser settings. Disabling essential cookies may affect account access and website functionality.",
      "If non-essential analytics or advertising cookies are introduced, this policy and the relevant consent controls will be updated before their use.",
    ],
  },
  {
    title: "6. Third-Party Service Providers",
    content: [
      "We may engage third-party technology providers for authentication, database management, hosting, email delivery and payment processing.",
      "Personal information may be shared with such providers to the extent necessary to deliver the relevant services, subject to applicable contractual and legal safeguards.",
      "We do not sell personal information to third parties.",
      "Information may also be disclosed where required by law, a competent authority or a valid legal process.",
    ],
  },
  {
    title: "7. Payment Information",
    content: [
      "Online payment services are currently not enabled.",
      "When activated, payments are intended to be processed through an authorized third-party payment gateway.",
      "Fintrex Venture does not intend to collect or store complete debit card numbers, credit card numbers, CVV details, UPI PINs or banking passwords.",
      "Payment processing practices and applicable provider details will be updated before online payments are activated.",
    ],
  },
  {
    title: "8. Data Security",
    content: [
      "We aim to implement reasonable technical and organizational safeguards to protect personal information against unauthorized access, disclosure, alteration and loss.",
      "Access to personal information is intended to be restricted to authorized personnel and service providers who require it for legitimate purposes.",
      "No internet-based service can guarantee absolute security.",
      "Where required by applicable law, affected users and relevant authorities will be notified of personal data breaches.",
    ],
  },
  {
    title: "9. Data Retention",
    content: [
      "Personal information will be retained only for as long as reasonably necessary for the purposes for which it was collected or as required by applicable law.",
      "Certain transaction records, security logs and regulatory records may need to be retained after account closure.",
      "Information that is no longer required will be deleted or anonymized, subject to applicable legal and technical requirements.",
    ],
  },
  {
    title: "10. Your Privacy Rights",
    content: [
      "Subject to applicable law, users may request access to information about their personal data, correction of inaccurate information and erasure of information that is no longer required.",
      "Users may withdraw consent, raise privacy grievances and exercise nomination rights where applicable.",
      "Requests may be submitted through our designated privacy contact. Reasonable identity verification may be required before processing a request.",
    ],
  },
  {
    title: "11. Children's Privacy",
    content: [
      "Our membership and research services are intended for individuals aged 18 years or above.",
      "We do not intend to knowingly collect personal information from children.",
      "If we become aware that personal information has been collected from a child without the legally required authorization, appropriate steps will be taken in accordance with applicable law.",
    ],
  },
  {
    title: "12. International Data Processing",
    content: [
      "Our technology service providers may process or store information outside India.",
      "Any such processing or transfer will be subject to applicable Indian law and relevant data protection requirements.",
    ],
  },
  {
    title: "13. External Websites",
    content: [
      "Our website may contain links to stock exchanges, regulatory authorities, company websites and other external resources.",
      "This Privacy Policy does not govern the privacy practices of independent third-party websites.",
      "Users should review the privacy policies of such websites before providing personal information.",
    ],
  },
  {
    title: "14. Changes to This Privacy Policy",
    content: [
      "This Privacy Policy may be updated to reflect changes in our services, technology, business practices or applicable legal requirements.",
      "The revised policy will be published on this page. Additional notice or fresh consent will be provided where required by applicable law.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="ipo-home">

      <SiteHeader />

      <section className="fv-legal-page">

        <div className="fv-legal-container">

          <Link
            href="/"
            className="fv-legal-back"
          >
            ← Back to Homepage
          </Link>

          <div className="fv-legal-header">

            <p className="fv-legal-tag">
              LEGAL & COMPLIANCE
            </p>

            <h1>Privacy Policy</h1>

            <p>
              Fintrex Venture – IPO Research & Ratings
            </p>

            <p className="fv-legal-date">
              Draft version: 1.0 | 23 December 2026
            </p>

          </div>

          <div className="fv-legal-notice">
            Pre-launch draft. Subject to final legal
            and operational review.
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

            <h2>
              15. Contact and Grievance Redressal
            </h2>

            <p>
              For privacy-related questions, requests
              or grievances, please contact us through
              our designated privacy contact.
            </p>

            <div className="fv-legal-contact">

              <h3>Fintrex Venture</h3>

              <p>
                Individual / Sole Proprietorship
              </p>

              <p>
                Proprietor: Pending confirmation
              </p>

              <p>
                Brooklyn Tower, Ahmedabad,
                Gujarat, India
              </p>

              <p>
                Proposed Email:
                {" "}support@fintrexventure.com
              </p>

              <p>
                Grievance contact and complete postal
                address will be confirmed before launch.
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