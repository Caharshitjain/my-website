
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  publishRating,
  unpublishRating,
} from "./actions";

export default async function RatingsPage({

  searchParams,

}: {

  searchParams: Promise<{
    ipo?: string;
    status?: string;
  }>;

}) {

  const params = await searchParams;

  const supabase = await createClient();

  // AUTHENTICATION

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // ADMIN ACCESS

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  // LOAD IPO RECORDS

  const { data: ipos, error: ipoError } =
    await supabase
      .from("ipos")
      .select(`
        id,
        company_name,
        segment,
        is_published
      `)
      .order("company_name");

  if (ipoError) {
    throw new Error("Unable to load IPO records.");
  }

  const selectedIPO = ipos?.find(
    ipo => ipo.id === params.ipo
  );

  // LOAD PRIVATE AND PUBLIC RATINGS

  const financialResult = selectedIPO
    ? await supabase
        .from("ipo_financials")
        .select(`
          financial_score,
          calculated_rating,
          expert_rating,
          expert_remarks,
          final_rating,
          rating_completeness,
          updated_at
        `)
        .eq("ipo_id", selectedIPO.id)
        .maybeSingle()
    : null;

  const publicResult = selectedIPO
    ? await supabase
        .from("ipo_public_ratings")
        .select("*")
        .eq("ipo_id", selectedIPO.id)
        .maybeSingle()
    : null;

  if (
    financialResult?.error ||
    publicResult?.error
  ) {
    throw new Error("Unable to load saved ratings.");
  }

  const financials = financialResult?.data;

  const publicRating = publicResult?.data;

  const readyToPublish = Boolean(

    selectedIPO?.is_published &&

    financials &&

    Number(financials.rating_completeness) === 100 &&

    financials.financial_score !== null &&

    financials.final_rating &&

    (
      !financials.expert_rating ||
      financials.expert_remarks?.trim()
    )

  );

  return (

    <main className="ipo-home">

      <div className="research-container">

        <a
          href="/admin"
          className="research-link"
        >
          ← Back to Admin Dashboard
        </a>

        {/* HEADER */}

        <section className="research-header">

          <div>

            <p className="section-tag">
              FINTREX VENTURE ADMIN
            </p>

            <h1>IPO Rating Publication</h1>

            <p>
              Review, approve and manage
              publicly available IPO ratings.
            </p>

          </div>

        </section>

        {/* SUCCESS MESSAGE */}

        {params.status === "published" &&

          publicRating?.is_published && (

          <section className="research-summary">

            <h3 style={{ color: "#34d399" }}>
              Rating published successfully.
            </h3>

          </section>

        )}

        {params.status === "unpublished" &&

          publicRating?.is_published === false && (

          <section className="research-summary">

            <h3 style={{ color: "#fbbf24" }}>
              Rating unpublished successfully.
            </h3>

          </section>

        )}

        {/* IPO SELECTION */}

        <section className="research-summary">

          <p className="section-tag">
            SELECT IPO
          </p>

          <h2>Choose Company</h2>

          <form
            method="GET"
            className="research-admin-form"
          >

            <select
              name="ipo"
              defaultValue={params.ipo || ""}
              required
            >

              <option value="">
                Select IPO
              </option>

              {(ipos || []).map((ipo) => (

                <option
                  key={ipo.id}
                  value={ipo.id}
                >

                  {ipo.company_name} - {ipo.segment}

                </option>

              ))}

            </select>

            <button
              type="submit"
              className="btn primary"
            >

              Load Rating →

            </button>

          </form>

        </section>

        {selectedIPO && (

          <>

            {/* COMPANY DETAILS */}

            <section className="research-summary">

              <p className="section-tag">
                SELECTED COMPANY
              </p>

              <h2>
                {selectedIPO.company_name}
              </h2>

              <p>
                {selectedIPO.segment} IPO
              </p>

              <p>

                IPO Status:{" "}

                <b style={{
                  color: selectedIPO.is_published
                    ? "#34d399"
                    : "#fbbf24",
                }}>

                  {selectedIPO.is_published
                    ? "Published"
                    : "Unpublished"}

                </b>

              </p>

            </section>

            {/* PRIVATE RATING */}

            <section className="research-summary">

              <p className="section-tag">
                PRIVATE RATING ASSESSMENT
              </p>

              <h2>Saved Rating Information</h2>

              {financials ? (

                <>

                  <div className="financial-result-grid">

                    <div className="financial-result">

                      <p>Calculated Score</p>

                      <h3>

                        {financials.financial_score !== null
                          ? `${Number(financials.financial_score).toFixed(2)} / 100`
                          : "Pending"}

                      </h3>

                    </div>

                    <div className="financial-result">

                      <p>Calculated Rating</p>

                      <h3>
                        {financials.calculated_rating || "Pending"}
                      </h3>

                    </div>

                    <div className="financial-result">

                      <p>Expert Rating</p>

                      <h3>
                        {financials.expert_rating || "Not assigned"}
                      </h3>

                    </div>

                    <div className="financial-result">

                      <p>Assessment Completeness</p>

                      <h3>

                        {financials.rating_completeness ?? 0}%

                      </h3>

                    </div>

                  </div>

                  <div style={{ marginTop: 25 }}>

                    <h3>Private Expert Remarks</h3>

                    <p style={{ whiteSpace: "pre-wrap" }}>

                      {financials.expert_remarks || "No remarks entered."}

                    </p>

                  </div>

                  <div
                    className="financial-result"
                    style={{
                      marginTop: 25,
                      textAlign: "center",
                    }}
                  >

                    <p>PROPOSED PUBLIC RATING</p>

                    <h3 style={{
                      fontSize: 48,
                      color: "#34d399",
                    }}>

                      {financials.final_rating || "Pending"}

                    </h3>

                    <p>

                      {financials.expert_rating
                        ? "Expert rating"
                        : "Calculated rating"}

                    </p>

                  </div>

                </>

              ) : (

                <p>
                  No saved financial analysis found.
                  Complete financial analysis first.
                </p>

              )}

              <a
                href={`/admin/analysis?ipo=${selectedIPO.id}`}
                className="btn secondary"
                style={{
                  marginTop: 20,
                  display: "inline-block",
                }}
              >

                Edit Financial Analysis →

              </a>

            </section>

            {/* EXISTING PUBLIC RATING */}

            <section className="research-summary">

              <p className="section-tag">
                PUBLICATION STATUS
              </p>

              <h2>Current Public Rating</h2>

              <p style={{
                color: publicRating?.is_published &&
                  selectedIPO.is_published
                    ? "#34d399"
                    : "#fbbf24",
              }}>

                {publicRating?.is_published &&
                  selectedIPO.is_published
                    ? "Published"
                    : "Not publicly available"}

              </p>

              {publicRating && (

                <>

                  <div className="financial-result-grid">

                    <div className="financial-result">

                      <p>Published Rating</p>

                      <h3>
                        {publicRating.published_rating}
                      </h3>

                    </div>

                    <div className="financial-result">

                      <p>Calculated Research Score</p>

                      <h3>

                        {Number(
                          publicRating.published_score
                        ).toFixed(2)} / 100

                      </h3>

                    </div>

                  </div>

                  <p style={{ marginTop: 20 }}>

                    Last published:{" "}

                    {publicRating.published_at
                      ? new Date(
                          publicRating.published_at
                        ).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })
                      : "Not published"}

                  </p>

                  <h3>Published Summary</h3>

                  <p style={{ whiteSpace: "pre-wrap" }}>

                    {publicRating.public_summary}

                  </p>

                </>

              )}

            </section>

            {/* PUBLICATION FORM */}

            <section className="research-summary">

              <p className="section-tag">
                APPROVAL AND PUBLICATION
              </p>

              <h2>Public Research Summary</h2>

              <p>

                This summary will be available to
                free users. Do not include private
                expert remarks or confidential data.

              </p>

              <form
                action={publishRating}
                className="research-admin-form"
              >

                <input
                  type="hidden"
                  name="ipo_id"
                  value={selectedIPO.id}
                />

                <input
                  type="hidden"
                  name="reviewed_version"
                  value={financials?.updated_at || ""}
                />

                <textarea
                  name="public_summary"
                  rows={8}
                  maxLength={3000}
                  required
                  defaultValue={
                    publicRating?.public_summary || ""
                  }
                  placeholder="Enter a balanced public research summary covering financial strengths, valuation and material risks."
                />

                <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginTop: 20,
                }}>

                  <input
                    type="checkbox"
                    name="approved"
                    value="yes"
                    required
                    style={{ width: "auto" }}
                  />

                  <span>

                    I have reviewed the financial
                    information, rating and public
                    summary and approve publication.

                  </span>

                </label>

                {!readyToPublish && (

                  <p style={{ color: "#fbbf24" }}>

                    Publish the IPO record and complete
                    all six rating categories before
                    publishing its rating.

                  </p>

                )}

                <button
                  type="submit"
                  className="btn primary"
                  disabled={!readyToPublish}
                  style={{
                    marginTop: 20,
                    opacity: readyToPublish ? 1 : 0.5,
                  }}
                >

                  {publicRating?.is_published
                    ? "Update Published Rating"
                    : "Publish Rating"} →

                </button>

              </form>

              {publicRating?.is_published && (

                <form
                  action={unpublishRating}
                  style={{ marginTop: 20 }}
                >

                  <input
                    type="hidden"
                    name="ipo_id"
                    value={selectedIPO.id}
                  />

                  <button
                    type="submit"
                    className="btn secondary"
                    style={{
                      color: "#f87171",
                      borderColor: "#f87171",
                    }}
                  >

                    Unpublish Rating

                  </button>

                </form>

              )}

              <p style={{ marginTop: 25 }}>

                Published ratings are separate
                from private financial analysis.
                Editing a draft does not automatically
                update the published rating.

                Fintrex Venture grades are internal
                research assessments, not credit ratings.
                Listing gains are not guaranteed.

              </p>

            </section>

          </>

        )}

      </div>

    </main>

  );
}
