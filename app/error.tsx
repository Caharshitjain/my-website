"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {

  return (

    <main className="fv-error-page">

      <div className="fv-error-container">

        <div className="fv-error-logo">
          FV
        </div>

        <h2 className="fv-error-brand">
          FINTREX <span>VENTURE</span>
        </h2>

        <p className="fv-error-tagline">
          IPO RESEARCH & RATINGS
        </p>

        <div
          className="fv-error-icon"
          aria-hidden="true"
        >
          !
        </div>

        <p className="fv-error-tag">
          TEMPORARY ERROR
        </p>

        <h1>
          Something went wrong.
        </h1>

        <p className="fv-error-description">
          We encountered an unexpected issue
          while loading this page.
          Please try again.
        </p>

        <div className="fv-error-actions">

          <button
            type="button"
            className="fv-error-primary"
            onClick={() => reset()}
          >
            ↻ Try Again
          </button>

          <Link
            href="/"
            className="fv-error-secondary"
          >
            Back to Homepage
          </Link>

        </div>

        <div className="fv-error-help">

          <p>
            Still experiencing issues?{" "}
            <Link href="/#contact">
              Contact Support
            </Link>
          </p>

        </div>

        <p className="fv-error-footer">
          Research Smarter. Invest Informed.
        </p>

      </div>

    </main>

  );

}