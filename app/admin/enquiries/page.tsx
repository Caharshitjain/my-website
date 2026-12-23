import EnquiryFilters from "./EnquiryFilters";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { updateEnquiry } from "./actions";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{
    success?: string;
    error?: string;
    search?: string;
    status?: string;
    category?: string;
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

  const { data, error } = await supabase
    .from("contact_enquiries")
    .select(`
      id,
      full_name,
      email,
      mobile,
      enquiry_type,
      message,
      status,
      admin_notes,
      created_at,
      updated_at
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  const enquiries = data || [];

  // ENQUIRY FILTERS

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 100)
      : "";

  const status =
    typeof params.status === "string" &&
    ["new", "in_progress", "resolved"].includes(
      params.status
    )
      ? params.status
      : "all";

  const category =
    typeof params.category === "string" &&
    [
      "IPO Research",
      "Membership Support",
      "Payment Support",
      "Business Enquiry",
      "Other",
    ].includes(params.category)
      ? params.category
      : "all";

  const filteredEnquiries = enquiries.filter((item) => {

    const matchesSearch =
      !search ||
      item.full_name.toLowerCase().includes(
        search.toLowerCase()
      ) ||
      item.email.toLowerCase().includes(
        search.toLowerCase()
      );

    const matchesStatus =
      status === "all" ||
      item.status === status;

    const matchesCategory =
      category === "all" ||
      item.enquiry_type === category;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory
    );

  });

  // ENQUIRY STATISTICS

  const stats = [
    {
      label: "Recent Enquiries",
      value: enquiries.length,
      color: "#f8fafc",
    },
    {
      label: "New",
      value: enquiries.filter(
        (e) => e.status === "new"
      ).length,
      color: "#60a5fa",
    },
    {
      label: "In Progress",
      value: enquiries.filter(
        (e) => e.status === "in_progress"
      ).length,
      color: "#fbbf24",
    },
    {
      label: "Resolved",
      value: enquiries.filter(
        (e) => e.status === "resolved"
      ).length,
      color: "#34d399",
    },
  ];

  return (

    <main className="fv-admin-enquiries">

      <div className="fv-enquiry-admin-header">

        <div>

          <p className="fv-enquiry-admin-tag">
            FINTREX VENTURE ADMIN
          </p>

          <h1>Enquiry Management</h1>

          <p>
            Manage customer enquiries and support requests.
          </p>

        </div>

        <Link
          href="/admin"
          className="fv-enquiry-back"
        >
          ← Back to Admin
        </Link>

      </div>

      {/* SUCCESS MESSAGE */}

      {params.success === "updated" && (

        <p
          role="status"
          className="fv-enquiry-success"
        >
          Enquiry updated successfully.
        </p>

      )}

      {/* ERROR MESSAGE */}

      {params.error && (

        <p
          role="alert"
          className="fv-enquiry-error"
        >
          Unable to update enquiry.
          Please refresh the page and try again.
        </p>

      )}

      {/* STATISTICS */}

      <div className="fv-enquiry-stats">

        {stats.map((item) => (

          <div
            className="fv-enquiry-stat"
            key={item.label}
          >

            <p>{item.label}</p>

            <h2 style={{ color: item.color }}>
              {error ? "—" : item.value}
            </h2>

          </div>

        ))}

      </div>

      {/* FILTER SECTION */}

      <EnquiryFilters
        key={JSON.stringify([search, status, category])}
        initialSearch={search}
        initialStatus={status}
        initialCategory={category}
      />

      {/* ENQUIRY LIST */}

      <h2 className="fv-enquiry-list-title">
        Recent Customer Enquiries
      </h2>

      {!error && (

        <p className="fv-enquiry-list-note">

          Showing {filteredEnquiries.length} of{" "}
          {enquiries.length} recent enquiries
          (latest 100).

        </p>

      )}

      {error && (

        <p
          role="alert"
          className="fv-enquiry-error"
        >
          Unable to load enquiries.
          Please try again.
        </p>

      )}

      {!error && filteredEnquiries.length === 0 && (

        <div className="fv-enquiry-empty">

          {enquiries.length === 0
            ? "No customer enquiries received yet."
            : "No matching enquiries found."}

        </div>

      )}

      {!error && filteredEnquiries.map((enquiry) => (

        <article
          className="fv-enquiry-admin-card"
          key={enquiry.id}
        >

          <div className="fv-enquiry-card-header">

            <div>

              <h3>{enquiry.full_name}</h3>

              <p>{enquiry.email}</p>

              <p>
                Mobile: {enquiry.mobile || "Not provided"}
              </p>

            </div>

            <span
              className="fv-enquiry-status"
              data-status={enquiry.status}
            >

              {enquiry.status.replaceAll("_", " ")}

            </span>

          </div>

          <div className="fv-enquiry-category">
            {enquiry.enquiry_type}
          </div>

          <div className="fv-enquiry-message">
            {enquiry.message}
          </div>

          {/* UPDATE ENQUIRY FORM */}

          <form
            key={enquiry.updated_at}
            action={updateEnquiry}
            className="fv-enquiry-edit-form"
          >

            <input
              type="hidden"
              name="id"
              value={enquiry.id}
            />

            <input
              type="hidden"
              name="updated_at"
              value={enquiry.updated_at}
            />

            <label>

              Update Enquiry Status

              <select
                name="status"
                defaultValue={enquiry.status}
                required
              >

                <option value="new">
                  New
                </option>

                <option value="in_progress">
                  In Progress
                </option>

                <option value="resolved">
                  Resolved
                </option>

              </select>

            </label>

            <label>

              Internal Admin Remarks

              <textarea
                name="admin_notes"
                defaultValue={enquiry.admin_notes || ""}
                placeholder="Enter internal remarks..."
                rows={4}
                maxLength={3000}
              />

            </label>

            <button
              type="submit"
              className="fv-enquiry-save"
            >
              Save Changes
            </button>

          </form>

          <div className="fv-enquiry-card-footer">

            Received:{" "}

            {new Date(
              enquiry.created_at
            ).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}

          </div>

        </article>

      ))}

    </main>

  );

}