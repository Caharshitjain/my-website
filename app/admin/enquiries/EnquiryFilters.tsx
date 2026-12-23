"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EnquiryFilters({
  initialSearch,
  initialStatus,
  initialCategory,
}: {
  initialSearch: string;
  initialStatus: string;
  initialCategory: string;
}) {

  const router = useRouter();

  const [search, setSearch] =
    useState(initialSearch);

  const [status, setStatus] =
    useState(initialStatus);

  const [category, setCategory] =
    useState(initialCategory);

  function applyFilters() {

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (status !== "all") {
      params.set("status", status);
    }

    if (category !== "all") {
      params.set("category", category);
    }

    router.push(
      `/admin/enquiries?${params.toString()}`
    );

  }

  function resetFilters() {

    setSearch("");
    setStatus("all");
    setCategory("all");

    router.push("/admin/enquiries");

  }

  return (

    <form
      className="fv-enquiry-filters"
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters();
      }}
    >

      <input
        type="search"
        aria-label="Search enquiries"
        placeholder="Search customer name or email..."
        value={search}
        maxLength={100}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        aria-label="Enquiry status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >

        <option value="all">All Status</option>
        <option value="new">New</option>
        <option value="in_progress">In Progress</option>
        <option value="resolved">Resolved</option>

      </select>

      <select
        aria-label="Enquiry category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >

        <option value="all">All Categories</option>
        <option>IPO Research</option>
        <option>Membership Support</option>
        <option>Payment Support</option>
        <option>Business Enquiry</option>
        <option>Other</option>

      </select>

      <button type="submit">
        Apply Filters
      </button>

      <button
        type="button"
        onClick={resetFilters}
        className="fv-enquiry-reset"
      >
        Reset
      </button>

    </form>

  );

}