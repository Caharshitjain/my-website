import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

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

export default async function CustomerPaymentsPage() {

  const supabase = await createClient();

  // CUSTOMER AUTHENTICATION

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // VERIFY CUSTOMER ACCOUNT

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || !profile) {
    throw new Error("Unable to verify account.");
  }

  if (profile.role !== "user") {
    redirect("/admin");
  }

  // LOAD CUSTOMER PAYMENT ORDERS

  const { data: orders, error: ordersError } =
    await supabase
      .from("payment_orders")
      .select(`
        id,
        plan_code,
        amount_paise,
        status,
        razorpay_order_id,
        created_at,
        paid_at
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

  if (ordersError) {
    throw new Error("Unable to load payment history.");
  }

  const paymentOrders = orders ?? [];

  const orderIds = paymentOrders.map(
    (order) => order.id
  );

  // LOAD CUSTOMER TRANSACTIONS

  const transactionsResult = orderIds.length > 0
    ? await supabase
        .from("payment_transactions")
        .select(`
          id,
          order_id,
          razorpay_payment_id,
          amount_paise,
          status,
          payment_method,
          refunded_amount_paise,
          created_at
        `)
        .in("order_id", orderIds)
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [], error: null };

  if (transactionsResult.error) {
    throw new Error("Unable to load transactions.");
  }

  const transactions = transactionsResult.data ?? [];

  const orderMap = new Map(
    paymentOrders.map((order) => [order.id, order])
  );

  // PAYMENT SUMMARY CALCULATIONS

  const paidOrders = paymentOrders.filter(
    (order) => order.status === "paid"
  );

  const capturedTransactions = transactions.filter(
    (payment) =>
      payment.status === "captured" ||
      payment.status === "refunded"
  );

  const grossPaid = capturedTransactions.reduce(
    (total, payment) => total + payment.amount_paise,
    0
  );

  const totalRefunds = capturedTransactions.reduce(
    (total, payment) =>
      total + payment.refunded_amount_paise,
    0
  );

  const netPaid = grossPaid - totalRefunds;

  const stats = [
    {
      label: "Payment Orders",
      value: paymentOrders.length,
    },
    {
      label: "Successful Orders",
      value: paidOrders.length,
    },
    {
      label: "Gross Paid",
      value: formatAmount(grossPaid),
    },
    {
      label: "Total Refunds",
      value: formatAmount(totalRefunds),
    },
    {
      label: "Net Paid",
      value: formatAmount(netPaid),
    },
  ];

  return (

    <main className="ipo-home">

      {/* COMMON WEBSITE HEADER */}

      <SiteHeader />

      <div className="admin-membership-page">

        {/* PAYMENT HISTORY HEADER */}

        <header className="admin-membership-header">

          <div>

            <p className="admin-membership-brand">
              FINTREX VENTURE
            </p>

            <h1>My Payment History</h1>

            <p>
              View your membership payments
              and transaction details.
            </p>

          </div>

          <Link
            href="/dashboard"
            className="admin-membership-back"
          >
            Back to My Account
          </Link>

        </header>

        {/* PAYMENT SUMMARY */}

        <section className="admin-membership-section">

          <p className="admin-membership-note">

            Online payments are currently unavailable.
            Complimentary memberships do not generate
            payment transactions.

          </p>

          <p className="admin-membership-note">

            Showing up to 100 recent orders and
            100 associated transactions.
            Summary amounts reflect these records only.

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

        {/* CUSTOMER MEMBERSHIP ORDERS */}

        <section className="admin-membership-section">

          <h2>My Membership Orders</h2>

          <div className="admin-membership-table-wrapper">

            <table className="admin-membership-table">

              <thead>

                <tr>

                  <th>Membership Plan</th>

                  <th>Amount</th>

                  <th>Status</th>

                  <th>Order Reference</th>

                  <th>Order Date</th>

                  <th>Paid On</th>

                </tr>

              </thead>

              <tbody>

                {paymentOrders.length === 0 ? (

                  <tr>

                    <td colSpan={6}>

                      You have no payment orders yet.

                    </td>

                  </tr>

                ) : (

                  paymentOrders.map((order) => (

                    <tr key={order.id}>

                      <td>

                        {order.plan_code === "monthly"
                          ? "Monthly Premium"
                          : "Annual Premium"}

                      </td>

                      <td>

                        {formatAmount(order.amount_paise)}

                      </td>

                      <td>

                        {order.status.toUpperCase()}

                      </td>

                      <td>

                        {order.razorpay_order_id || "—"}

                      </td>

                      <td>

                        {formatDate(order.created_at)}

                      </td>

                      <td>

                        {formatDate(order.paid_at)}

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* CUSTOMER PAYMENT TRANSACTIONS */}

        <section className="admin-membership-section">

          <h2>My Transactions</h2>

          <div className="admin-membership-table-wrapper">

            <table className="admin-membership-table">

              <thead>

                <tr>

                  <th>Plan</th>

                  <th>Payment Reference</th>

                  <th>Amount</th>

                  <th>Payment Method</th>

                  <th>Status</th>

                  <th>Refund Amount</th>

                  <th>Date</th>

                </tr>

              </thead>

              <tbody>

                {transactions.length === 0 ? (

                  <tr>

                    <td colSpan={7}>

                      No payment transactions found.

                    </td>

                  </tr>

                ) : (

                  transactions.map((payment) => {

                    const order =
                      orderMap.get(payment.order_id);

                    return (

                      <tr key={payment.id}>

                        <td>

                          {order?.plan_code === "monthly"
                            ? "Monthly Premium"
                            : order?.plan_code === "annual"
                              ? "Annual Premium"
                              : "—"}

                        </td>

                        <td>

                          {payment.razorpay_payment_id}

                        </td>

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

        {/* MEMBERSHIP SHORTCUT */}

        <section className="admin-membership-section">

          <Link
            href="/membership"
            className="admin-membership-audit-button"
          >

            View Membership Plans

          </Link>

        </section>

      </div>

      {/* COMMON WEBSITE FOOTER */}

      <SiteFooter />

    </main>

  );

}