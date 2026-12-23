import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Snapshot = {
  plan_code?: string;
  status?: string;
  starts_at?: string | null;
  ends_at?: string | null;
};

function formatDate(value?: string | null) {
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

function getActivity(
  action: string,
  oldData: Snapshot | null,
  newData: Snapshot | null
) {
  if (action === "INSERT") {
    return newData?.status === "active"
      ? "Membership Activated"
      : "Subscription Created";
  }

  if (action === "DELETE") {
    return "Subscription Deleted";
  }

  if (
    oldData?.status !== "cancelled" &&
    newData?.status === "cancelled"
  ) {
    return "Membership Cancelled";
  }

  if (
    oldData?.status !== "active" &&
    newData?.status === "active"
  ) {
    return "Membership Activated";
  }

  if (
    oldData?.ends_at &&
    newData?.ends_at &&
    Date.parse(newData.ends_at) >
      Date.parse(oldData.ends_at)
  ) {
    return "Membership Extended";
  }

  return "Membership Updated";
}

export default async function MembershipAuditPage() {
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

  const { data: auditLogs, error: auditError } =
    await supabase
      .from("membership_audit_log")
      .select(
        "id, user_id, subscription_id, performed_by, action, old_data, new_data, created_at"
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);

  if (auditError) {
    throw new Error("Unable to load membership audit history.");
  }

  const logs = auditLogs ?? [];

  const profileIds = Array.from(
    new Set(
      logs
        .flatMap((log) => [
          log.user_id,
          log.performed_by,
        ])
        .filter((id): id is string => Boolean(id))
    )
  );

  const names = new Map<string, string>();

  if (profileIds.length > 0) {
    const { data: profiles, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", profileIds);

    if (profileError) {
      throw new Error("Unable to load audit profile names.");
    }

    for (const profile of profiles ?? []) {
      names.set(
        profile.id,
        profile.full_name || "Unnamed User"
      );
    }
  }

  const records = logs.map((log) => ({
    ...log,
    activity: getActivity(
      log.action,
      log.old_data,
      log.new_data
    ),
  }));

  const activations = records.filter(
    (log) => log.activity === "Membership Activated"
  ).length;

  const extensions = records.filter(
    (log) => log.activity === "Membership Extended"
  ).length;

  const cancellations = records.filter(
    (log) => log.activity === "Membership Cancelled"
  ).length;

  return (
    <main className="admin-membership-page">

      <div className="admin-membership-header">
        <div>
          <p className="admin-membership-brand">
            FINTREX VENTURE
          </p>

          <h1>Membership Audit History</h1>

          <p>
            Read-only history of membership changes.
          </p>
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
          <p>Recent Activities</p>
          <h2>{records.length}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Activations</p>
          <h2>{activations}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Extensions</p>
          <h2>{extensions}</h2>
        </div>

        <div className="admin-membership-card">
          <p>Cancellations</p>
          <h2>{cancellations}</h2>
        </div>

      </div>

      <section className="admin-membership-section">

        <h2>Activity History</h2>

        <p className="admin-membership-note">
          Showing up to 100 recent activities.
          All dates are displayed in IST.
          Summary counts relate to displayed records.
        </p>

        <div className="admin-membership-table-wrapper">

          <table className="admin-membership-table">

            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Activity</th>
                <th>Plan</th>
                <th>Previous Status</th>
                <th>New Status</th>
                <th>Previous Expiry</th>
                <th>New Expiry</th>
                <th>Performed By</th>
              </tr>
            </thead>

            <tbody>

              {records.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    No membership activities recorded.
                  </td>
                </tr>
              ) : (
                records.map((log) => (
                  <tr key={log.id}>

                    <td>
                      {formatDate(log.created_at)}
                    </td>

                    <td title={log.user_id}>
                      {names.get(log.user_id) ||
                        log.user_id}
                    </td>

                    <td>
                      <span className="audit-activity">
                        {log.activity}
                      </span>
                    </td>

                    <td>
                      {log.new_data?.plan_code ||
                        log.old_data?.plan_code ||
                        "—"}
                    </td>

                    <td>
                      {log.old_data?.status || "—"}
                    </td>

                    <td>
                      {log.new_data?.status || "—"}
                    </td>

                    <td>
                      {formatDate(log.old_data?.ends_at)}
                    </td>

                    <td>
                      {formatDate(log.new_data?.ends_at)}
                    </td>

                    <td title={log.performed_by ?? ""}>
                      {log.performed_by
                        ? names.get(log.performed_by) ||
                          log.performed_by
                        : "System / SQL"}
                    </td>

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