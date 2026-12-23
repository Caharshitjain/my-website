
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import {
  saveResearch,
  publishResearch,
  unpublishResearch,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    ipo_id?: string;
    error?: string;
    message?: string;
  }>;
}) {

  const params = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/dashboard");
  }

  // LOAD IPO RECORDS

  const { data: ipos, error: ipoError } =
    await supabase
      .from("ipos")
      .select(`
        id,
        company_name,
        segment,
        status,
        is_published
      `)
      .order("created_at", { ascending: false });

  const selectedIPO = (ipos || []).find(
    (ipo) => ipo.id === params.ipo_id
  );

  // LOAD SAVED RESEARCH

  let existingReport = "";
  let reportExists = false;
  let reportPublished = false;
  let reportError = false;
  let updatedAt = "";

  if (selectedIPO) {

    const { data: report, error } =
      await supabase
        .from("ipo_reports")
        .select(`
          report_markdown,
          is_published,
          updated_at
        `)
        .eq("ipo_id", selectedIPO.id)
        .maybeSingle();

    reportError = !!error;

    if (report) {

      reportExists = true;
      existingReport = report.report_markdown || "";
      reportPublished = report.is_published;
      updatedAt = report.updated_at || "";

    }

  }

  const inputStyle = {
    width: "100%",
    padding: 14,
    background: "#0f172a",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: 8,
    fontSize: 15,
    marginTop: 10,
    marginBottom: 20,
    boxSizing: "border-box" as const,
  };

  const cardStyle = {
    background: "#111e30",
    padding: 25,
    borderRadius: 12,
    marginBottom: 25,
  };

  return (

    <main className="ipo-home">

      {/* NAVIGATION */}

      <nav className="navbar">

        <a href="/" className="logo">
          FinTrex<span> Venture</span>
        </a>

        <div className="nav-links">

          <a href="/admin">Admin Dashboard</a>

          <a href="/admin/analysis">
            Financial Analysis
          </a>

          <a href="/admin/ratings">
            Rating Publication
          </a>

          <a href="/">View Website</a>

        </div>

      </nav>

      <section style={{
        maxWidth: 1100,
        margin: "40px auto",
        padding: 25,
      }}>

        <p className="section-tag">
          PREMIUM RESEARCH MANAGEMENT
        </p>

        <h1>IPO Research Publication Centre</h1>

        <p style={{
          color: "#94a3b8",
          marginBottom: 30,
        }}>

          Create, review and publish premium IPO research.

        </p>

        {/* NOTIFICATIONS */}

        {params.error && (

          <div style={{
            padding: 15,
            background: "#450a0a",
            color: "#fca5a5",
            borderRadius: 8,
            marginBottom: 20,
          }}>
            {params.error}
          </div>

        )}

        {params.message && (

          <div style={{
            padding: 15,
            background: "#064e3b",
            color: "#6ee7b7",
            borderRadius: 8,
            marginBottom: 20,
          }}>
            {params.message}
          </div>

        )}

        {/* SELECT IPO */}

        <div style={cardStyle}>

          <h2>Select IPO</h2>

          {ipoError ? (

            <p>Unable to load IPO records.</p>

          ) : (

            <form method="GET" action="/admin/research">

              <select
                name="ipo_id"
                defaultValue={selectedIPO?.id || ""}
                style={inputStyle}
                required
              >

                <option value="">Select an IPO</option>

                {(ipos || []).map((ipo) => (

                  <option key={ipo.id} value={ipo.id}>

                    {ipo.company_name} — {ipo.segment}

                  </option>

                ))}

              </select>

              <button
                type="submit"
                className="primary-btn"
              >
                Load Research
              </button>

            </form>

          )}

        </div>

        {selectedIPO && !reportError && (

          <>

            {/* REPORT STATUS */}

            <div style={cardStyle}>

              <h2>{selectedIPO.company_name}</h2>

              <p style={{
                color: "#94a3b8",
                marginTop: 10,
              }}>

                {selectedIPO.segment} |
                {" "}{selectedIPO.status}

              </p>

              <div style={{
                display: "flex",
                gap: 15,
                flexWrap: "wrap",
                marginTop: 20,
              }}>

                <span style={{
                  padding: "8px 15px",
                  borderRadius: 8,
                  background: reportPublished
                    ? "#064e3b"
                    : "#422006",
                  color: reportPublished
                    ? "#6ee7b7"
                    : "#fbbf24",
                }}>

                  Research: {
                    reportPublished
                      ? "Published"
                      : reportExists
                        ? "Draft"
                        : "New Report"
                  }

                </span>

                <span style={{
                  padding: "8px 15px",
                  borderRadius: 8,
                  background: "#0f172a",
                  color: "#34d399",
                }}>

                  Premium Members Only

                </span>

              </div>

              {updatedAt && (

                <p style={{
                  color: "#94a3b8",
                  marginTop: 15,
                }}>

                  Last updated: {
                    new Date(updatedAt).toLocaleString(
                      "en-IN",
                      { timeZone: "Asia/Kolkata" }
                    )
                  }

                </p>

              )}

            </div>

            {/* RESEARCH EDITOR */}

            <div style={cardStyle}>

              <h2>Detailed IPO Research Editor</h2>

              {reportPublished && (

                <p style={{
                  color: "#fbbf24",
                  margin: "15px 0",
                }}>

                  Saving changes as a draft will
                  unpublish the current report.

                </p>

              )}

              <form action={saveResearch}>

                <input
                  type="hidden"
                  name="ipo_id"
                  value={selectedIPO.id}
                />

                <textarea
                  name="report_markdown"
                  aria-label="Detailed IPO Research"
                  defaultValue={existingReport}
                  rows={25}
                  maxLength={100000}
                  required
                  style={{
                    ...inputStyle,
                    lineHeight: 1.7,
                    resize: "vertical",
                  }}
                  placeholder={`1. Company Overview

2. Business Model

3. Financial Performance

4. Revenue and Profit Growth

5. Financial Ratios

6. IPO Valuation

7. Peer Comparison

8. Objects of the Issue

9. Strengths and Opportunities

10. Risks and Concerns

11. GMP and Subscription Analysis

12. Listing Gain Outlook

13. Expert Research Conclusion`}
                />

                <button
                  type="submit"
                  className="primary-btn"
                >
                  Save Research Draft
                </button>

              </form>

            </div>

            {/* SAVED RESEARCH PREVIEW */}

            {reportExists && (

              <div style={cardStyle}>

                <h2>Saved Research Preview</h2>

                <div style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  lineHeight: 1.8,
                  background: "#0f172a",
                  padding: 20,
                  borderRadius: 8,
                  marginTop: 20,
                }}>

                  {existingReport}

                </div>

              </div>

            )}

            {/* PUBLICATION CONTROLS */}

            {reportExists && (

              <div style={cardStyle}>

                <h2>Publication Controls</h2>

                <p style={{
                  color: "#94a3b8",
                  margin: "15px 0 25px",
                }}>

                  Review the saved report before publication.
                  Unsaved editor changes will not be published.
                  Use sample reports during security testing.

                </p>

                {reportPublished ? (

                  <form action={unpublishResearch}>

                    <input
                      type="hidden"
                      name="ipo_id"
                      value={selectedIPO.id}
                    />

                    <button
                      type="submit"
                      style={{
                        background: "#dc2626",
                        color: "#ffffff",
                        padding: "14px 24px",
                        border: "none",
                        borderRadius: 8,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >

                      Unpublish Research

                    </button>

                  </form>

                ) : selectedIPO.is_published &&
                    existingReport.trim() ? (

                  <form action={publishResearch}>

                    <input
                      type="hidden"
                      name="ipo_id"
                      value={selectedIPO.id}
                    />

                    <button
                      type="submit"
                      className="primary-btn"
                    >

                      Publish Premium Research

                    </button>

                  </form>

                ) : (

                  <p style={{ color: "#fbbf24" }}>

                    Publish the IPO record and save a
                    valid research draft first.

                  </p>

                )}

              </div>

            )}

          </>

        )}

        {reportError && (

          <p style={{ color: "#fca5a5" }}>

            Unable to load the existing report.
            Editing has been disabled.

          </p>

        )}

      </section>

    </main>

  );

}
