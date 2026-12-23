"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">

      <body
        style={{
          margin: 0,
          background: "#080f1c",
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
        }}
      >

        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            boxSizing: "border-box",
          }}
        >

          <div
            style={{
              maxWidth: "550px",
              width: "100%",
              textAlign: "center",
            }}
          >

            <div
              style={{
                background: "#10b981",
                color: "#052e16",
                width: "70px",
                height: "70px",
                borderRadius: "16px",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 24px",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              FV
            </div>

            <h2>
              FINTREX{" "}
              <span style={{ color: "#34d399" }}>
                VENTURE
              </span>
            </h2>

            <p
              style={{
                color: "#94a3b8",
                fontSize: "12px",
                letterSpacing: "2px",
              }}
            >
              IPO RESEARCH & RATINGS
            </p>

            <p
              style={{
                color: "#fbbf24",
                marginTop: "40px",
                fontSize: "12px",
                letterSpacing: "2px",
              }}
            >
              TEMPORARY SERVICE ERROR
            </p>

            <h1 style={{ fontSize: "30px" }}>
              We are unable to load the website.
            </h1>

            <p
              style={{
                color: "#94a3b8",
                lineHeight: 1.8,
                fontSize: "15px",
              }}
            >
              An unexpected error has occurred.
              Please try again or return to
              the homepage.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "15px",
                marginTop: "30px",
              }}
            >

              <button
                type="button"
                onClick={() => reset()}
                style={{
                  background: "#10b981",
                  color: "#052e16",
                  border: "none",
                  padding: "14px 24px",
                  borderRadius: "8px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Try Again
              </button>

              <a
                href="/"
                style={{
                  color: "#ffffff",
                  border: "1px solid #334155",
                  padding: "14px 24px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "14px",
                }}
              >
                Back to Homepage
              </a>

            </div>

            <p
              style={{
                marginTop: "40px",
                color: "#94a3b8",
                fontSize: "12px",
              }}
            >
              Research Smarter. Invest Informed.
            </p>

          </div>

        </main>

      </body>

    </html>
  );
}