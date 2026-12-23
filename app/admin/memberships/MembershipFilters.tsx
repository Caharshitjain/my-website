"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function MembershipFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") ?? ""
  );

  const [plan, setPlan] = useState(
    searchParams.get("plan") ?? "all"
  );

  const [status, setStatus] = useState(
    searchParams.get("status") ?? "all"
  );

  function applyFilters() {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (plan !== "all") {
      params.set("plan", plan);
    }

    if (status !== "all") {
      params.set("status", status);
    }

    router.push(
      "/admin/memberships" +
        (params.size ? `?${params.toString()}` : "")
    );
  }

  function resetFilters() {
    setSearch("");
    setPlan("all");
    setStatus("all");
    router.push("/admin/memberships");
  }

  return (
    <form
      className="membership-filter-bar"
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters();
      }}
    >
      <input
        type="search"
        aria-label="Search customer name"
        placeholder="Search customer name..."
        value={search}
        onChange={(event) =>
          setSearch(event.target.value)
        }
      />

      <select
        aria-label="Membership plan"
        value={plan}
        onChange={(event) =>
          setPlan(event.target.value)
        }
      >
        <option value="all">All Plans</option>
        <option value="free">Free</option>
        <option value="monthly">Monthly Premium</option>
        <option value="annual">Annual Premium</option>
      </select>

      <select
        aria-label="Membership status"
        value={status}
        onChange={(event) =>
          setStatus(event.target.value)
        }
      >
        <option value="all">All Statuses</option>
        <option value="Free">Free</option>
        <option value="Active">Active</option>
        <option value="Expired">Expired</option>
        <option value="Pending">Pending</option>
        <option value="Cancelled">Cancelled</option>
        <option value="Scheduled">Scheduled</option>
        <option value="Inactive">Inactive</option>
      </select>

      <button type="submit">
        Apply Filters
      </button>

      <button
        type="button"
        className="membership-reset-button"
        onClick={resetFilters}
      >
        Reset
      </button>
    </form>
  );
}