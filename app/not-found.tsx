import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <main className="ipo-home">

      <SiteHeader />

      <section className="fv-not-found-page">

        <div className="fv-not-found-container">

          <div className="fv-not-found-code">
            404
          </div>

          <p className="fv-not-found-tag">
            PAGE NOT FOUND
          </p>

          <h1>Page Not Found</h1>

          <p className="fv-not-found-description">
            The page you are looking for may have
            been moved, removed or is unavailable.
          </p>

          <div className="fv-not-found-actions">

            <Link
              href="/"
              className="fv-not-found-primary"
            >
              Back to Homepage
            </Link>

            <Link
              href="/#ipos"
              className="fv-not-found-secondary"
            >
              Explore IPOs →
            </Link>

          </div>

          <div className="fv-not-found-help">
            <p>
              Need assistance?{" "}
              <Link href="/#contact">
                Contact Us
              </Link>
            </p>
          </div>

          <p className="fv-not-found-footer">
            Research Smarter. Invest Informed.
          </p>

        </div>

      </section>

      <SiteFooter />

    </main>
  );
}