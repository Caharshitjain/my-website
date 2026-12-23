export default function Loading() {

  return (

    <main
      className="fv-loading-page"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >

      <div className="fv-loading-container">

        <div className="fv-loading-logo">
          FV
        </div>

        <h1 className="fv-loading-brand">
          FINTREX <span>VENTURE</span>
        </h1>

        <p className="fv-loading-tagline">
          IPO RESEARCH & RATINGS
        </p>

        <div
          className="fv-loading-spinner"
          aria-hidden="true"
        />

        <h2>
          Loading your experience...
        </h2>

        <p className="fv-loading-description">
          Please wait while we prepare
          the information.
        </p>

        <div
          className="fv-loading-progress"
          aria-hidden="true"
        >
          <div className="fv-loading-progress-bar" />
        </div>

        <p className="fv-loading-footer">
          Research Smarter. Invest Informed.
        </p>

      </div>

    </main>

  );

}