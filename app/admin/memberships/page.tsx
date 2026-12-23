import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MembershipFilters from "./MembershipFilters";

export const dynamic = "force-dynamic";

type Subscription = {
  id: string;
  user_id: string;
  plan_code: string;
  status: string;
  starts_at: string | null;
  ends_at: string | null;
  payment_reference: string | null;
  created_at: string;
};

type PageProps = {
  searchParams: Promise<{
    search?: string;
    plan?: string;
    status?: string;
  }>;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export default async function MembershipsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const search =
    typeof params.search === "string"
      ? params.search.trim().toLowerCase()
      : "";

  const plan =
    typeof params.plan === "string"
      ? params.plan
      : "all";

  const status =
    typeof params.status === "string"
      ? params.status
      : "all";

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: adminProfile, error: adminError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (adminError || adminProfile?.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: customers, error: customerError } =
    await supabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .eq("role", "user")
      .order("created_at", { ascending: false });

  const { data: subscriptions, error: subscriptionError } =
    await supabase
      .from("subscriptions")
      .select(
        "id, user_id, plan_code, status, starts_at, ends_at, payment_reference, created_at"
      )
      .order("created_at", { ascending: false });

  if (customerError || subscriptionError) {
    throw new Error("Unable to load membership information.");
  }

  const now = Date.now();

  const members = (customers ?? []).map((customer) => {
    const history = (subscriptions ?? []).filter(
      (sub) => sub.user_id === customer.id
    ) as Subscription[];

    const activeSubscription = history
      .filter(
        (sub) =>
          sub.status === "active" &&
          ["monthly", "annual"].includes(sub.plan_code) &&
          sub.starts_at !== null &&
          sub.ends_at !== null &&
          new Date(sub.starts_at).getTime() <= now &&
          new Date(sub.ends_at).getTime() > now
      )
      .sort(
        (a, b) =>
          new Date(b.ends_at!).getTime() -
          new Date(a.ends_at!).getTime()
      )[0];

    const latest = history[0];

    let membershipStatus = "Free";

    if (activeSubscription) {
      membershipStatus = "Active";
    } else if (latest) {
      if (latest.status === "cancelled") {
        membershipStatus = "Cancelled";
      } else if (latest.status === "pending") {
        membershipStatus = "Pending";
      } else if (
        latest.status === "expired" ||
        (latest.ends_at &&
          new Date(latest.ends_at).getTime() <= now)
      ) {
        membershipStatus = "Expired";
      } else if (
        latest.status === "active" &&
        latest.starts_at &&
        new Date(latest.starts_at).getTime() > now
      ) {
        membershipStatus = "Scheduled";
      } else {
        membershipStatus = "Inactive";
      }
    }

    return {
      ...customer,
      activeSubscription,
      latestSubscription: activeSubscription ?? latest,
      currentPlan: activeSubscription?.plan_code ?? "free",
      status: membershipStatus,
      historyCount: history.length,
    };
  });

  const totalCustomers = members.length;

  const freeMembers = members.filter(
    (member) => member.currentPlan === "free"
  ).length;

  const monthlyMembers = members.filter(
    (member) => member.currentPlan === "monthly"
  ).length;

  const annualMembers = members.filter(
    (member) => member.currentPlan === "annual"
  ).length;

  const activeMembers = monthlyMembers + annualMembers;

  const expiredMembers = members.filter(
    (member) => member.status === "Expired"
  ).length;

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      !search ||
      (member.full_name ?? "")
        .toLowerCase()
        .includes(search);

    const matchesPlan =
      plan === "all" ||
      member.currentPlan === plan;

    const matchesStatus =
      status === "all" ||
      member.status === status;

    return matchesSearch && matchesPlan && matchesStatus;
  });

  const stats = [
    { label: "Total Customers", value: totalCustomers },
    { label: "Free Members", value: freeMembers },
    { label: "Monthly Premium", value: monthlyMembers },
    { label: "Annual Premium", value: annualMembers },
    { label: "Active Memberships", value: activeMembers },
    { label: "Expired Memberships", value: expiredMembers },
  ];

  return (
    <main className="admin-membership-page">

      <div className="admin-membership-header">
        <div>
          <p className="admin-membership-brand">
            FINTREX VENTURE
          </p>

          <h1>Membership Management</h1>

          <p>
            Monitor registered customers and premium
            subscriptions.
          </p>
        </div>

        <Link
          href="/admin"
          className="admin-membership-back"
        >
          Back to Dashboard
        </Link>
        <Link
  href="/admin/memberships/audit"
  className="admin-membership-audit-button"
>
  Audit History
</Link>
      </div>

      <div className="admin-membership-grid">
        {stats.map((stat) => (
          <div
            className="admin-membership-card"
            key={stat.label}
          >
            <p>{stat.label}</p>
            <h2>{stat.value}</h2>
          </div>
        ))}
      </div>

      <div className="admin-membership-section">
        <h2>Membership Plans</h2>

        <div className="admin-membership-grid">

          <div className="admin-membership-card">
            <p>Free Membership</p>
            <h2>₹0</h2>
            <span>Basic IPO ratings</span>
          </div>

          <div className="admin-membership-card">
            <p>Monthly Premium</p>
            <h2>₹99</h2>
            <span>Per month</span>
          </div>

          <div className="admin-membership-card">
            <p>Annual Premium</p>
            <h2>₹999</h2>
            <span>Per year</span>
          </div>

        </div>
      </div>

      <div className="admin-membership-section">

        <h2>Registered Customers</h2>

        <MembershipFilters
          key={JSON.stringify([search, plan, status])}
        />

        <p
          className="admin-membership-note"
          style={{ marginBottom: "18px" }}
        >
          Showing {filteredMembers.length} of{" "}
          {totalCustomers} customers
        </p>

        <div className="admin-membership-table-wrapper">

          <table className="admin-membership-table">

            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Registered On</th>
                <th>Current Plan</th>
                <th>Status</th>
                <th>Activation Date</th>
                <th>Expiry Date</th>
                <th>Subscriptions</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: "center",
                      padding: "35px",
                    }}
                  >
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id}>

                    <td>
                      {member.full_name ||
                        "Unnamed Customer"}
                    </td>

                    <td>
                      {formatDate(member.created_at)}
                    </td>

                    <td>
                      {member.currentPlan === "monthly"
                        ? "Monthly Premium"
                        : member.currentPlan === "annual"
                        ? "Annual Premium"
                        : "Free"}
                    </td>

                    <td>
                      <span
                        className={`membership-status ${member.status.toLowerCase()}`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        member.latestSubscription?.starts_at ??
                          null
                      )}
                    </td>

                    <td>
                      {formatDate(
                        member.latestSubscription?.ends_at ??
                          null
                      )}
                    </td>

                    <td>{member.historyCount}</td>

                    <td>
 <Link
  href={`/admin/memberships/${member.id}`}
  className="membership-manage-button"
>
  Manage
</Link>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        <p className="admin-membership-note">
          Membership activation, extension and cancellation
          controls will be enabled in the next development
          stage.
        </p>

      </div>

    </main>
  );
}