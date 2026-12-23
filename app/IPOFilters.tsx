
"use client";

import { useState } from "react";

type IPO = {
  id: string;
  company_name: string;
  segment: string;
  price_band: string | null;
  status: string;
  rating: string | null;
  published_score: number | string | null;
  rating_source: string | null;
  public_summary: string;
  published_at: string | null;
};

type Rating = {
  grade: string;
  label: string;
  color: string;
};

export default function IPOFilters({
  ipos,
  ratings,
  hasError,
}: {
  ipos: IPO[];
  ratings: Rating[];
  hasError: boolean;
}) {

  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("All");
  const [status, setStatus] = useState("All");
  const [rating, setRating] = useState("All");

  // FILTER IPO RECORDS

  const filteredIPOs = ipos.filter((ipo) => {

    return (

      ipo.company_name
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&

      (segment === "All" ||
        ipo.segment === segment) &&

      (status === "All" ||
        ipo.status === status) &&

      (rating === "All" ||
        (ipo.rating || "Pending") === rating)

    );

  });

  // RESET FILTERS

  function resetFilters() {

    setSearch("");
    setSegment("All");
    setStatus("All");
    setRating("All");

  }

  // FORMAT RESEARCH SCORE

  function formatScore(
    score: number | string | null
  ) {

    if (
      score === null ||
      score === undefined ||
      String(score).trim() === ""
    ) {
      return "—";
    }

    const value = Number(score);

    return Number.isFinite(value) &&
      value >= 0 &&
      value <= 100
      ? `${value.toFixed(2)} / 100`
      : "—";

  }

  // FORMAT PUBLICATION DATE

  function formatDate(date: string | null) {

    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    return parsed.toLocaleDateString("en-IN", {

      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",

    });

  }

  return (

    <>

      {/* IPO FILTER PANEL */}

      <div className="ipo-filter-panel">

        <input
          className="ipo-search"
          type="search"
          aria-label="Search IPO company name"
          placeholder="Search IPO company name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="ipo-filter-tabs">

          {["All", "Mainboard", "SME"].map((item) => (

            <button
              type="button"
              key={item}
              aria-pressed={segment === item}
              className={`filter-tab ${
                segment === item ? "active" : ""
              }`}
              onClick={() => setSegment(item)}
            >

              {item === "All" ? "All IPOs" : item}

            </button>

          ))}

        </div>

        <div className="ipo-filter-controls">

          <select
            aria-label="Filter by IPO status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >

            <option value="All">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="listed">Listed</option>
            <option value="withdrawn">Withdrawn</option>

          </select>

          <select
            aria-label="Filter by IPO rating"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >

            <option value="All">All Ratings</option>

            {ratings.map((item) => (

              <option
                key={item.grade}
                value={item.grade}
              >

                {item.grade}

              </option>

            ))}

            <option value="Pending">
              Rating Pending
            </option>

          </select>

          <button
            type="button"
            className="reset-filters"
            onClick={resetFilters}
          >

            Reset Filters

          </button>

        </div>

        <p
          className="ipo-result-count"
          aria-live="polite"
        >

          {hasError
            ? "IPO data unavailable"
            : `Showing ${filteredIPOs.length} of ${ipos.length} IPOs`}

        </p>

      </div>

      {/* PUBLIC IPO RATINGS TABLE */}

      <div
        className="ipo-table-wrapper"
        style={{ overflowX: "auto" }}
      >

       <table
  className="ipo-table fv-ipo-table"
  style={{ minWidth: 1050 }}
>

          <thead>

            <tr>

              <th>Company Name</th>
              <th>Category</th>
              <th>Price Band</th>
              <th>IPO Status</th>
              <th>Fintrex Rating</th>
              <th>Calculated Score</th>
              <th>Rating Source</th>
              <th>Published On</th>
              <th>Research</th>

            </tr>

          </thead>

          <tbody>

            {hasError ? (

              <tr>

                <td
                  colSpan={9}
                  className="empty-state"
                >

                  Unable to load IPO ratings.

                </td>

              </tr>

            ) : filteredIPOs.length > 0 ? (

              filteredIPOs.map((ipo) => {

                const ratingInfo = ratings.find(
                  (r) => r.grade === ipo.rating
                );

                const hasPublishedRating =
                  Boolean(ratingInfo);

                return (

                  <tr key={ipo.id}>

                    {/* COMPANY NAME */}

                    <td>

                      <a
                        href={`/ipo/${ipo.id}`}
                        className="research-link"
                        style={{ fontWeight: 600 }}
                      >

                        {ipo.company_name}

                      </a>

                    </td>

                    {/* IPO CATEGORY */}

                    <td>{ipo.segment}</td>

                    {/* PRICE BAND */}

                    <td>

                      {ipo.price_band ||
                        "To be announced"}

                    </td>

                    {/* IPO STATUS */}

                    <td>
  <span
    className="fv-ipo-status"
    data-status={ipo.status.toLowerCase()}
  >
    {ipo.status}
  </span>
</td>

                    {/* APPROVED RATING */}

                    <td>

                     <span
  className="fv-rating-badge"
  data-rating={
    hasPublishedRating ? ipo.rating : "NR"
  }
>
  {hasPublishedRating
    ? ipo.rating
    : "Pending"}
</span>

                      {ratingInfo && (

                        <small style={{
                          display: "block",
                          marginTop: 5,
                          fontSize: 11,
                          color: "#94a3b8",
                        }}>

                          {ratingInfo.label}

                        </small>

                      )}

                    </td>

                    {/* CALCULATED SCORE */}

                    <td>

                      {hasPublishedRating
                        ? formatScore(ipo.published_score)
                        : "—"}

                    </td>

                    {/* RATING SOURCE */}

                    <td>

                      {hasPublishedRating
                        ? ipo.rating_source === "expert"
                          ? "Expert"
                          : ipo.rating_source === "calculated"
                            ? "Calculated"
                            : "—"
                        : "—"}

                    </td>

                    {/* PUBLICATION DATE */}

                    <td>

                      {hasPublishedRating
                        ? formatDate(ipo.published_at)
                        : "—"}

                    </td>

                    {/* RESEARCH LINKS */}

                    <td>

                      <a
                        href={`/ipo/${ipo.id}`}
                        className="research-link"
                      >

                        View Research →

                      </a>

                      {hasPublishedRating &&
                        ipo.public_summary && (

                        <details style={{
                          marginTop: 10,
                          maxWidth: 300,
                        }}>

                          <summary style={{
                            cursor: "pointer",
                            color: "#34d399",
                            fontSize: 12,
                          }}>

                            Free Summary

                          </summary>

                          <p style={{
                            marginTop: 10,
                            fontSize: 13,
                            lineHeight: 1.7,
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                          }}>

                            {ipo.public_summary}

                          </p>

                        </details>

                      )}

                    </td>

                  </tr>

                );

              })

            ) : (

              <tr>

                <td
                  colSpan={9}
                  className="empty-state"
                >

                  {ipos.length === 0
                    ? "Published IPO records will appear here."
                    : "No matching IPOs found."}

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* RATING DISCLAIMER */}

      <p style={{
        marginTop: 20,
        color: "#94a3b8",
        fontSize: 13,
        lineHeight: 1.7,
      }}>

        Fintrex Venture ratings are internal research
        assessments, not credit ratings. The calculated
        score may differ from the expert-assigned grade.
        IPO investments involve market risks, and listing
        gains are not guaranteed.

      </p>

    </>

  );

}
