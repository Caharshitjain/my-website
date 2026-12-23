import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PaymentFilters from "./PaymentFilters";
import PaymentExport from "./PaymentExport";
export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    search?: string;
    plan?: string;
    status?: string;
    from?: string;
    to?: string;
  }>;
};

function formatAmount(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function dateKey(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function validDate(value: unknown) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : "";
}

export default async function AdminPaymentsPage({
  searchParams,
}: PageProps) {

  const params = await searchParams;

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 100).toLowerCase()
      : "";

  const plan =
    params.plan === "monthly" ||
    params.plan === "annual"
      ? params.plan
      : "all";

  const allowedStatuses = [
    "created",
    "pending",
    "authorized",
    "paid",
    "captured",
    "failed",
    "refunded",
    "expired",
    "cancelled",
  ];

  const status =
    typeof params.status === "string" &&
    allowedStatuses.includes(params.status)
      ? params.status
      : "all";

  const from = validDate(params.from);
  const to = validDate(params.to);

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

  const [
    ordersResult,
    transactionsResult,
    customersResult,
  ] = await Promise.all([

    supabase
      .from("payment_orders")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(100),

    supabase
      .from("payment_transactions")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(100),

    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "user"),

  ]);

  if (
    ordersResult.error ||
    transactionsResult.error ||
    customersResult.error
  ) {
    throw new Error("Unable to load payment dashboard.");
  }

  const orders = ordersResult.data ?? [];
  const transactions = transactionsResult.data ?? [];
  const customers = customersResult.data ?? [];

  const customerNames = new Map(
    customers.map((customer) => [
      customer.id,
      customer.full_name,
    ])
  );

  const orderMap = new Map(
    orders.map((order) => [order.id, order])
  );

  function matchesDate(value: string) {
    const date = dateKey(value);

    if (from && date < from) return false;
    if (to && date > to) return false;

    return true;
  }

  const filteredOrders = orders.filter((order) => {

    const relatedPayments = transactions.filter(
      (payment) => payment.order_id === order.id
    );

    const customerName =
      customerNames.get(order.user_id) || "";

    const searchableText = [
      customerName,
      order.user_id,
      order.razorpay_order_id || "",
      ...relatedPayments.map(
        (payment) => payment.razorpay_payment_id
      ),
    ].join(" ").toLowerCase();

    const matchesSearch =
      !search || searchableText.includes(search);

    const matchesPlan =
      plan === "all" || order.plan_code === plan;

    const matchesStatus =
      status === "all" ||
      order.status === status ||
      relatedPayments.some(
        (payment) => payment.status === status
      );

    return (
      matchesSearch &&
      matchesPlan &&
      matchesStatus &&
      matchesDate(order.created_at)
    );
  });

  const filteredTransactions = transactions.filter(
    (payment) => {

      const order = orderMap.get(payment.order_id);

      const customerName = order
        ? customerNames.get(order.user_id) || ""
        : "";

      const searchableText = [
        customerName,
        order?.user_id || "",
        order?.razorpay_order_id || "",
        payment.razorpay_payment_id,
      ].join(" ").toLowerCase();

      const matchesSearch =
        !search || searchableText.includes(search);

      const matchesPlan =
        plan === "all" || order?.plan_code === plan;

      const matchesStatus =
        status === "all" ||
        payment.status === status ||
        order?.status === status;

      return (
        matchesSearch &&
        matchesPlan &&
        matchesStatus &&
        matchesDate(payment.created_at)
      );
    }
  );

  const paidOrders = filteredOrders.filter(
    (order) => order.status === "paid"
  );

  const pendingOrders = filteredOrders.filter(
    (order) =>
      order.status === "pending" ||
      order.status === "created"
  );

  const failedTransactions =
    filteredTransactions.filter(
      (payment) => payment.status === "failed"
    );

  const capturedTransactions =
    filteredTransactions.filter(
      (payment) =>
        payment.status === "captured" ||
        payment.status === "refunded"
    );

  const grossCollection = capturedTransactions.reduce(
    (total, payment) => total + payment.amount_paise,
    0
  );

  const totalRefunds = capturedTransactions.reduce(
    (total, payment) =>
      total + payment.refunded_amount_paise,
    0
  );

  const netCollection = grossCollection - totalRefunds;

  const stats = [
    {
      label: "Matching Payment Orders",
      value: filteredOrders.length,
    },
    {
      label: "Gross Captured Amount",
      value: formatAmount(grossCollection),
    },
    {
      label: "Total Refunds",
      value: formatAmount(totalRefunds),
    },
    {
      label: "Net Captured Amount",
      value: formatAmount(netCollection),
    },
    {
      label: "Paid Orders",
      value: paidOrders.length,
    },
    {
      label: "Pending Orders",
      value: pendingOrders.length,
    },
    {
      label: "Failed Transactions",
      value: failedTransactions.length,
    },
    {
      label: "Monthly Membership Sales",
      value: paidOrders.filter(
        (order) => order.plan_code === "monthly"
      ).length,
    },
    {
      label: "Annual Membership Sales",
      value: paidOrders.filter(
        (order) => order.plan_code === "annual"
      ).length,
    },
  ];

  return (
    <main className="admin-membership-page">

      <header className="admin-membership-header">

        <div>
          <p className="admin-membership-brand">
            FINTREX VENTURE
          </p>

          <h1>Payment Management</h1>

          <p>
            Monitor membership orders, payments
            and refunds.
          </p>
        </div>

        <Link
          href="/admin"
          className="admin-membership-back"
        >
          Back to Dashboard
        </Link>

      </header>

      <p className="admin-membership-note">
        Razorpay integration is currently on hold.
        Online payments are disabled.
        This dashboard is read-only.
      </p>

      <PaymentFilters
        key={JSON.stringify([
          search,
          plan,
          status,
          from,
          to,
        ])}
      />

      <section className="admin-membership-section">

        <h2>Payment Summary</h2>
        <div className="payment-export-actions">
  <PaymentExport
    filename="Fintrex_Payment_Orders"
    label="Export Orders"
    headers={[
      "Customer Name",
      "Membership Plan",
      "Amount (INR)",
      "Status",
      "Razorpay Order ID",
      "Created On (IST)",
      "Paid On (IST)",
    ]}
    rows={filteredOrders.map((order) => [
      customerNames.get(order.user_id) || order.user_id,
      order.plan_code,
      order.amount_paise / 100,
      order.status,
      order.razorpay_order_id || "",
      formatDate(order.created_at),
      formatDate(order.paid_at),
    ])}
  />

  <PaymentExport
    filename="Fintrex_Payment_Transactions"
    label="Export Transactions"
    headers={[
      "Customer Name",
      "Membership Plan",
      "Razorpay Order ID",
      "Payment ID",
      "Amount (INR)",
      "Payment Method",
      "Status",
      "Verified",
      "Refund Amount (INR)",
      "Created On (IST)",
    ]}
    rows={filteredTransactions.map((payment) => {
      const order = orderMap.get(payment.order_id);

      return [
        order
          ? customerNames.get(order.user_id) || order.user_id
          : "",
        order?.plan_code || "",
        order?.razorpay_order_id || "",
        payment.razorpay_payment_id,
        payment.amount_paise / 100,
        payment.payment_method || "",
        payment.status,
        payment.signature_verified ? "Yes" : "No",
        payment.refunded_amount_paise / 100,
        formatDate(payment.created_at),
      ];
    })}
  />
</div>

        <p className="admin-membership-note">
          Filters and summary amounts cover the latest
          100 orders and 100 transactions only.
          Related records outside this window may not
          be matched. Dates refer to record creation
          in Indian Standard Time.
          Captured amounts are not bank settlements.
        </p>

        <div className="admin-membership-grid">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="admin-membership-card"
            >
              <p>{stat.label}</p>
              <h2>{stat.value}</h2>
            </div>
          ))}

        </div>

      </section>

      <section className="admin-membership-section">

        <h2>
          Payment Orders ({filteredOrders.length})
        </h2>

        <div className="admin-membership-table-wrapper">

          <table className="admin-membership-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Razorpay Order ID</th>
                <th>Created On</th>
                <th>Paid On</th>
              </tr>
            </thead>

            <tbody>

              {filteredOrders.length === 0 ? (

                <tr>
                  <td colSpan={7}>
                    No matching payment orders found.
                  </td>
                </tr>

              ) : (

                filteredOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      {customerNames.get(order.user_id)
                        || order.user_id}
                    </td>

                    <td>
                      {order.plan_code === "monthly"
                        ? "Monthly Premium"
                        : "Annual Premium"}
                    </td>

                    <td>
                      {formatAmount(order.amount_paise)}
                    </td>

                    <td>{order.status.toUpperCase()}</td>

                    <td>
                      {order.razorpay_order_id || "—"}
                    </td>

                    <td>{formatDate(order.created_at)}</td>

                    <td>{formatDate(order.paid_at)}</td>

                  </tr>
                ))

              )}

            </tbody>

          </table>

        </div>

      </section>

      <section className="admin-membership-section">

        <h2>
          Payment Transactions
          ({filteredTransactions.length})
        </h2>

        <div className="admin-membership-table-wrapper">

          <table className="admin-membership-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Plan</th>
                <th>Payment ID</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Verified</th>
                <th>Refund Amount</th>
                <th>Created On</th>
              </tr>
            </thead>

            <tbody>

              {filteredTransactions.length === 0 ? (

                <tr>
                  <td colSpan={9}>
                    No matching payment transactions found.
                  </td>
                </tr>

              ) : (

                filteredTransactions.map((payment) => {

                  const order =
                    orderMap.get(payment.order_id);

                  return (
                    <tr key={payment.id}>

                      <td>
                        {order
                          ? customerNames.get(order.user_id)
                            || order.user_id
                          : "—"}
                      </td>

                      <td>
                        {order?.plan_code === "monthly"
                          ? "Monthly Premium"
                          : order?.plan_code === "annual"
                            ? "Annual Premium"
                            : "—"}
                      </td>

                      <td>{payment.razorpay_payment_id}</td>

                      <td>
                        {formatAmount(payment.amount_paise)}
                      </td>

                      <td>
                        {payment.payment_method || "—"}
                      </td>

                      <td>
                        {payment.status.toUpperCase()}
                      </td>

                      <td>
                        {payment.signature_verified
                          ? "Yes"
                          : "No"}
                      </td>

                      <td>
                        {formatAmount(
                          payment.refunded_amount_paise
                        )}
                      </td>

                      <td>
                        {formatDate(payment.created_at)}
                      </td>

                    </tr>
                  );
                })

              )}

            </tbody>

          </table>

        </div>

      </section>

    </main>
  );
}