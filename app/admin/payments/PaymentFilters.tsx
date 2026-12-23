"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function PaymentFilters() {
  const router = useRouter();
  const params = useSearchParams();

  const [search, setSearch] = useState(
    params.get("search") || ""
  );

  const [plan, setPlan] = useState(
    params.get("plan") || "all"
  );

  const [status, setStatus] = useState(
    params.get("status") || "all"
  );

  const [from, setFrom] = useState(
    params.get("from") || ""
  );

  const [to, setTo] = useState(
    params.get("to") || ""
  );

  function applyFilters() {
    const query = new URLSearchParams();

    if (search.trim()) {
      query.set("search", search.trim());
    }

    if (plan !== "all") {
      query.set("plan", plan);
    }

    if (status !== "all") {
      query.set("status", status);
    }

    if (from) query.set("from", from);
    if (to) query.set("to", to);

    router.push(
      `/admin/payments?${query.toString()}`
    );
  }

  function resetFilters() {
    setSearch("");
    setPlan("all");
    setStatus("all");
    setFrom("");
    setTo("");

    router.push("/admin/payments");
  }

  return (
    <section className="payment-filter-panel">

      <h2>Payment Search & Filters</h2>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters();
        }}
      >

        <div className="payment-filter-grid">

          <div className="payment-filter-field payment-search-field">
            <label htmlFor="payment-search">
              Search Customer / Order ID / Payment ID
            </label>

            <input
              id="payment-search"
              type="text"
              placeholder="Enter customer name or reference..."
              value={search}
              maxLength={100}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="payment-filter-field">
            <label htmlFor="payment-plan">
              Membership Plan
            </label>

            <select
              id="payment-plan"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
            >
              <option value="all">All Plans</option>
              <option value="monthly">Monthly Premium</option>
              <option value="annual">Annual Premium</option>
            </select>
          </div>

          <div className="payment-filter-field">
            <label htmlFor="payment-status">
              Payment Status
            </label>

            <select
              id="payment-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="created">Created</option>
              <option value="pending">Pending</option>
              <option value="authorized">Authorized</option>
              <option value="paid">Paid</option>
              <option value="captured">Captured</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="payment-filter-field">
            <label htmlFor="payment-from">From Date</label>

            <input
              id="payment-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div className="payment-filter-field">
            <label htmlFor="payment-to">To Date</label>

            <input
              id="payment-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

        </div>

        <div className="payment-filter-actions">

          <button
            type="submit"
            className="payment-filter-apply"
          >
            Apply Filters
          </button>

          <button
            type="button"
            className="payment-filter-reset"
            onClick={resetFilters}
          >
            Reset
          </button>

        </div>

      </form>
    </section>
  );
}