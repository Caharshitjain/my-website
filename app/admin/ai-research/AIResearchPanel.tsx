
"use client";

import { useState } from "react";
import { runAIResearch } from "./actions";
import type {
  AIResearchResult
} from "../analysis/aiResearch";

type IPO = {
  id: string;
  company_name: string;
  segment: string;
};

export default function AIResearchPanel({
  ipos,
}: {
  ipos: IPO[];
}) {

  const [ipoId, setIpoId] = useState("");

  const [sourceText, setSourceText] = useState("");

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [report, setReport] =
    useState<AIResearchResult | null>(null);

  const [error, setError] = useState(false);

  const selectedIPO = ipos.find(
    ipo => ipo.id === ipoId
  );

  // GENERATE AI RESEARCH

  async function generateResearch() {

    if (loading) return;

    if (!ipoId) {

      setError(true);

      setMessage("Please select an IPO.");

      return;

    }

    if (!window.confirm(
      "Generate an AI research draft? This request may incur OpenAI API charges."
    )) {
      return;
    }

    setLoading(true);
    setError(false);
    setReport(null);

    setMessage(
      "Generating AI research. Please wait..."
    );

    try {

      const result = await runAIResearch(
        ipoId,
        sourceText
      );

      setMessage(result.message);

      if (result.success && result.report) {

        setReport(result.report);

      } else {

        setError(true);

      }

    } catch {

      setError(true);

      setMessage(
        "Unable to generate AI research. Please check your server."
      );

    } finally {

      setLoading(false);

    }

  }

  // RESEARCH SECTIONS

  const sections = report ? [

    {
      title: "Company Overview",
      content: report.company_overview,
    },

    {
      title: "Industry Analysis",
      content: report.industry_analysis,
    },

    {
      title: "Financial Analysis",
      content: report.financial_analysis,
    },

    {
      title: "Valuation Analysis",
      content: report.valuation_analysis,
    },

    {
      title: "Management & Governance",
      content: report.management_governance,
    },

    {
      title: "Objects of the Issue",
      content: report.objects_of_issue,
    },

    {
      title: "Subscription Analysis",
      content: report.subscription_analysis,
    },

    {
      title: "Grey Market Premium Analysis",
      content: report.gmp_analysis,
    },

    {
      title: "Listing Outlook",
      content: report.listing_outlook,
    },

    {
      title: "Research Conclusion",
      content: report.conclusion,
    },

  ] : [];

  return (

    <>

      {/* IPO SELECTION */}

      <section className="research-summary">

        <p className="section-tag">
          AI RESEARCH CONFIGURATION
        </p>

        <h2>Select IPO</h2>

        <div className="research-admin-form">

          <select
            value={ipoId}
            disabled={loading}
            onChange={(e) => {

              setIpoId(e.target.value);
              setSourceText("");
              setReport(null);
              setMessage("");
              setError(false);

            }}
          >

            <option value="">
              Select Company
            </option>

            {ipos.map((ipo) => (

              <option
                key={ipo.id}
                value={ipo.id}
              >

                {ipo.company_name} - {ipo.segment}

              </option>

            ))}

          </select>

        </div>

        {selectedIPO && (

          <div style={{ marginTop: 20 }}>

            <h3>{selectedIPO.company_name}</h3>

            <p>{selectedIPO.segment} IPO</p>

            <p>
              Saved financial information will
              be retrieved automatically.
            </p>

          </div>

        )}

      </section>

      {/* SOURCE INFORMATION */}

      <section className="research-summary">

        <p className="section-tag">
          SUPPORTING DOCUMENTS
        </p>

        <h2>RHP / DRHP Information</h2>

        <p>
          Paste relevant information from public
          IPO documents, including page references,
          business overview, promoters, objects
          of the issue and risk factors.
        </p>

        <div className="research-admin-form">

          <textarea
            rows={14}
            maxLength={80000}
            disabled={loading}
            value={sourceText}
            placeholder="Paste relevant RHP or DRHP information here..."
            onChange={(e) => {

              setSourceText(e.target.value);
              setReport(null);
              setMessage("");

            }}
          />

          <small>

            {sourceText.length.toLocaleString()}
            {" / 80,000 characters"}

          </small>

        </div>

        <p style={{ marginTop: 15 }}>

          Do not enter confidential information,
          unpublished price-sensitive information,
          passwords or personal identification details.
          Supplied information is sent to the AI provider.
          Without supporting documents, the AI rating
          will remain pending.

        </p>

        <button
          type="button"
          className="btn primary"
          disabled={loading || !ipoId}
          onClick={generateResearch}
          style={{
            marginTop: 20,
            opacity: loading || !ipoId ? 0.5 : 1,
          }}
        >

          {loading
            ? "Generating AI Research..."
            : "Generate AI Research Report →"}

        </button>

        {message && (

          <p
            role="status"
            style={{
              marginTop: 20,
              color: error ? "#f87171" : "#34d399",
            }}
          >

            {message}

          </p>

        )}

      </section>

      {/* AI RESEARCH RESULTS */}

      {report && (

        <>

          <section className="research-summary">

            <p className="section-tag">
              PRIVATE AI RESEARCH DRAFT
            </p>

            <h2>
              {selectedIPO?.company_name}
            </h2>

            <div
              className="financial-result"
              style={{
                marginTop: 25,
                textAlign: "center",
              }}
            >

              <p>FINTREX VENTURE AI RATING</p>

              <h3 style={{ fontSize: 48 }}>

                {report.ai_rating || "Pending"}

              </h3>

              <p>{report.rating_reason}</p>

              <small>
                Subject to expert verification
              </small>

            </div>

          </section>

          {/* DETAILED RESEARCH */}

          {sections.map((section) => (

            <section
              className="research-summary"
              key={section.title}
            >

              <h2>{section.title}</h2>

              <p style={{ whiteSpace: "pre-wrap" }}>

                {section.content}

              </p>

            </section>

          ))}

          {/* KEY STRENGTHS */}

          <section className="research-summary">

            <h2 style={{ color: "#34d399" }}>
              Key Strengths
            </h2>

            <ul style={{ paddingLeft: 25 }}>

              {report.key_strengths.map(
                (strength, index) => (

                  <li
                    key={index}
                    style={{ marginBottom: 12 }}
                  >

                    {strength}

                  </li>

                )
              )}

            </ul>

          </section>

          {/* KEY RISKS */}

          <section className="research-summary">

            <h2 style={{ color: "#f87171" }}>
              Key Risks
            </h2>

            <ul style={{ paddingLeft: 25 }}>

              {report.key_risks.map(
                (risk, index) => (

                  <li
                    key={index}
                    style={{ marginBottom: 12 }}
                  >

                    {risk}

                  </li>

                )
              )}

            </ul>

          </section>

          {/* MISSING INFORMATION */}

          <section className="research-summary">

            <h2 style={{ color: "#fbbf24" }}>
              Missing Information
            </h2>

            <ul style={{ paddingLeft: 25 }}>

              {report.missing_information.map(
                (item, index) => (

                  <li
                    key={index}
                    style={{ marginBottom: 12 }}
                  >

                    {item}

                  </li>

                )
              )}

            </ul>

          </section>

          {/* DISCLAIMER */}

          <section className="research-summary">

            <p className="section-tag">
              EXPERT VERIFICATION REQUIRED
            </p>

            <p>

              This is an experimental AI-generated
              research draft. Verify all information
              against official IPO documents.

              GMP is unofficial and does not
              guarantee listing gains.

              This report has not been saved
              or published.

            </p>

          </section>

        </>

      )}

    </>

  );
}
