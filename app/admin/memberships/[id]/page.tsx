import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { manageMembership } from "../actions";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export default async function ManageCustomerPage({
  params,
}: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: admin, error: adminError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (adminError || admin?.role !== "admin") {
    redirect("/dashboard");
  }

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const { data: customer, error: customerError } =
    await supabase
      .from("profiles")
      .select("id, full_name, created_at, role")
      .eq("id", id)
      .eq("role", "user")
      .maybeSingle();

  if (customerError) {
    throw new Error("Unable to load customer.");
  }

  if (!customer) {
    notFound();
  }

  const { data: subscriptions, error: subError } =
    await supabase
      .from("subscriptions")
      .select(
        "id, plan_code, status, starts_at, ends_at, payment_reference, created_at"
      )
      .eq("user_id", id)
      .order("created_at", { ascending: false });

  if (subError) {
    throw new Error("Unable to load subscriptions.");
  }

  const now = Date.now();
  const history = subscriptions ?? [];

  const active = history.find(
    (sub) =>
      sub.status === "active" &&
      sub.starts_at &&
      sub.ends_at &&
      new Date(sub.starts_at).getTime() <= now &&
      new Date(sub.ends_at).getTime() > now
  );

  const scheduled = history.filter(
    (sub) =>
      sub.status === "active" &&
      sub.starts_at &&
      new Date(sub.starts_at).getTime() > now
  );

  const manageable = [
    ...(active ? [active] : []),
    ...scheduled,
  ];

  const currentPlan =
    active?.plan_code === "monthly"
      ? "Monthly Premium"
      : active?.plan_code === "annual"
      ? "Annual Premium"
      : "Free";

  return (
    <main className="admin-membership-page">

      <div className="admin-membership-header">
        <div>
          <p className="admin-membership-brand">
            FINTREX VENTURE
          </p>

          <h1>Manage Membership</h1>

          <p>{customer.full_name || "Unnamed Customer"}</p>
        </div>

        <Link
          href="/admin/memberships"
          className="admin-membership-back"
        >
          Back to Memberships
        </Link>
      </div>

      <div className="admin-membership-grid">

        <div className="admin-membership-card">
          <p>Customer Name</p>
          <h2>{customer.full_name || "Unnamed"}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Current Plan</p>
          <h2>{currentPlan}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Membership Status</p>
          <h2>
            {active
              ? "Active"
              : scheduled.length
              ? "Scheduled"
              : "Free"}
          </h2>
        </div>

        <div className="admin-membership-card">
          <p>Registered On</p>
          <h2>{formatDate(customer.created_at)}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Activation Date</p>
          <h2>{formatDate(active?.starts_at ?? null)}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Expiry Date</p>
          <h2>{formatDate(active?.ends_at ?? null)}</h2>
        </div>

      </div>

      <section className="admin-membership-section">

        <h2>Membership Actions</h2>

        <p className="admin-membership-note">
          Manual membership activation grants complimentary
          premium access. No payment is collected.
        </p>

        {!active && scheduled.length === 0 && (
          <div className="admin-membership-grid">

            <div className="admin-membership-card">
              <h2>Monthly Premium</h2>
              <p>Standard price: ₹99</p>
              <p>Validity: One calendar month</p>

              <form action={manageMembership}>
                <input
                  type="hidden"
                  name="user_id"
                  value={customer.id}
                />

                <input
                  type="hidden"
                  name="action"
                  value="activate_monthly"
                />

                <button
                  className="membership-action-button"
                  type="submit"
                >
                  Activate Monthly
                </button>
              </form>
            </div>

            <div className="admin-membership-card">
              <h2>Annual Premium</h2>
              <p>Standard price: ₹999</p>
              <p>Validity: One calendar year</p>

              <form action={manageMembership}>
                <input
                  type="hidden"
                  name="user_id"
                  value={customer.id}
                />

                <input
                  type="hidden"
                  name="action"
                  value="activate_annual"
                />

                <button
                  className="membership-action-button"
                  type="submit"
                >
                  Activate Annual
                </button>
              </form>
            </div>

          </div>
        )}

        {manageable.map((sub) => (
          <div
            className="admin-membership-card"
            key={sub.id}
            style={{ marginBottom: "18px" }}
          >
            <h2>
              {sub.plan_code === "monthly"
                ? "Monthly Premium"
                : "Annual Premium"}
            </h2>

            <p>
              Valid from: {formatDate(sub.starts_at)}
            </p>

            <p>
              Valid until: {formatDate(sub.ends_at)}
            </p>

            <form
              action={manageMembership}
              className="membership-action-form"
            >
              <input
                type="hidden"
                name="user_id"
                value={customer.id}
              />

              <input
                type="hidden"
                name="subscription_id"
                value={sub.id}
              />

              <input
                type="hidden"
                name="expected_expiry"
                value={sub.ends_at ?? ""}
              />

              <select
                name="action"
                aria-label="Membership action"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Select membership action
                </option>

                {active?.id === sub.id && (
                  <>
                    <option value="extend_monthly">
                      Extend by 1 Month
                    </option>

                    <option value="extend_annual">
                      Extend by 1 Year
                    </option>
                  </>
                )}

                <option value="cancel">
                  Cancel Membership
                </option>

              </select>

              <label className="membership-confirmation">
                <input type="checkbox" required />
                I confirm this membership change.
              </label>

              <button
                type="submit"
                className="membership-action-button"
              >
                Confirm Action
              </button>

            </form>
          </div>
        ))}

      </section>

      <section className="admin-membership-section">

        <h2>Subscription History</h2>

        <div className="admin-membership-table-wrapper">

          <table className="admin-membership-table">

            <thead>
              <tr>
                <th>Plan</th>
                <th>Status</th>
                <th>Activation</th>
                <th>Expiry</th>
                <th>Payment Reference</th>
                <th>Created On</th>
              </tr>
            </thead>

            <tbody>

              {history.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    No subscription history available.
                  </td>
                </tr>
              ) : (
                history.map((sub) => (
                  <tr key={sub.id}>

                    <td>
                      {sub.plan_code === "monthly"
                        ? "Monthly Premium"
                        : "Annual Premium"}
                    </td>

                    <td>
                      <span
                        className={`membership-status ${
                          sub.status === "active" &&
                          sub.ends_at &&
                          new Date(sub.ends_at).getTime() <= now
                            ? "expired"
                            : sub.status
                        }`}
                      >
                        {sub.status === "active" &&
                        sub.ends_at &&
                        new Date(sub.ends_at).getTime() <= now
                          ? "expired"
                          : sub.status === "active" &&
                            sub.starts_at &&
                            new Date(sub.starts_at).getTime() > now
                          ? "scheduled"
                          : sub.status}
                      </span>
                    </td>

                    <td>{formatDate(sub.starts_at)}</td>
                    <td>{formatDate(sub.ends_at)}</td>

                    <td>
                      {sub.payment_reference ||
                        "No payment reference"}
                    </td>

                    <td>{formatDate(sub.created_at)}</td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </section>

    </main>
  );
}