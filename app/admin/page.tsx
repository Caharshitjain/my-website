
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";

export default async function AdminPage() {

  let supabase;

  try {

    supabase = await createClient();

  } catch {

    return (
      <main className="admin-shell">
        <section className="admin-card">

          <div className="eyebrow">
            ADMIN SETUP
          </div>

          <h1>Connect your database</h1>

          <p>
            Supabase credentials are not configured.
            Check your .env.local file and restart
            the development server.
          </p>

          <a className="btn primary" href="/">
            Return to homepage
          </a>

        </section>
      </main>
    );
  }

  // AUTHENTICATION

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // ROLE VERIFICATION

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    !["admin", "analyst"].includes(profile.role)
  ) {

    return (
      <main className="admin-shell">
        <section className="admin-card">

          <div className="eyebrow">
            ACCOUNT ACCESS
          </div>

          <h1>Access not enabled</h1>

          <p>
            Your account does not have administrator
            or analyst access.
          </p>

          <form action={signOut}>

            <button
              className="btn secondary"
              type="submit"
            >
              Sign out
            </button>

          </form>

        </section>
      </main>
    );
  }

  const isAdmin = profile.role === "admin";

  // DASHBOARD MODULES

  const modules = [

    {
      number: "01",
      title: "IPO Management",
      description: "Add, edit and publish Mainboard and SME IPOs.",
      button: "Manage IPOs",
      href: "/admin/ipos",
      status: "Available",
    },

    {
      number: "02",
      title: "Financial Analysis",
      description: "Financial statements, growth, ratios and valuation.",
      button: "Financial Analysis",
      href: "/admin/analysis",
      status: "Available",
    },

    {
      number: "03",
      title: "IPO Rating Engine",
      description: "Automatic category scores and expert ratings.",
      button: "Manage Ratings",
      href: "/admin/analysis",
      status: "Available",
    },

    {
      number: "04",
      title: "AI Research Centre",
      description: "AI-powered IPO analysis, RHP review and research.",
      button: "AI Research",
      href: "",
      status: "Under Development",
    },

    {
      number: "05",
      title: "Research Reports",
      description: "Create and manage detailed IPO research drafts.",
      button: "Manage Research",
      href: "/admin/research",
      status: "Available",
    },

    {
      number: "06",
      title: "Premium Reports",
      description: "Premium research and paid subscriber access.",
      button: "Coming Soon",
      href: "",
      status: "Pending",
    },

    {
  number: "07",
  title: "Memberships",
  description: "Manage subscribers and membership plans.",
  button: "Manage Memberships",
  href: "/admin/memberships",
  status: "Available",
},

{
  number: "08",
  title: "Payment Management",
  description: "Razorpay payments and transaction management.",
  button: "Manage Payments",
  href: "/admin/payments",
  status: "Available",
},

{
  number: "09",
  title: "Enquiry Management",
  description: "Manage customer enquiries, support requests, status updates and internal remarks.",
  button: "Manage Enquiries",
  href: "/admin/enquiries",
  status: "Available",
},

  ];

  return (

    <main className="admin-shell">

      <section className="admin-card wide">

        {/* HEADER */}

        <div className="admin-top">

          <a className="brand" href="/">

            <span className="brandmark">
              F
            </span>

            <span>

              FINTREX <b>VENTURE</b>

              <small>
                ADMIN WORKSPACE
              </small>

            </span>

          </a>

          <form action={signOut}>

            <button
              className="btn secondary"
              type="submit"
            >
              Sign out
            </button>

          </form>

        </div>

        {/* WELCOME SECTION */}

        <div
          className="eyebrow"
          style={{ marginTop: 40 }}
        >
          CONTROL CENTRE
        </div>

        <h1>
          Welcome to your workspace.
        </h1>

        <p>

          Signed in as {user.email}.

          {" "}Access level: <b>{profile.role}</b>.

        </p>

        {/* MODULES */}

        <div className="admin-tiles">

          {modules.map((module) => (

            <div key={module.number}>

              <span>
                {module.number}
              </span>

              <b>
                {module.title}
              </b>

              <small>
                {module.description}
              </small>

              <small
                style={{
                  display: "block",
                  marginTop: 12,
                  color:
                    module.status === "Available"
                      ? "#34d399"
                      : "#94a3b8",
                }}
              >
                {module.status}
              </small>

              {module.href && isAdmin ? (

                <a
                  href={module.href}
                  className="btn primary"
                  style={{
                    marginTop: 15,
                    display: "inline-block",
                  }}
                >

                  {module.button} →

                </a>

              ) : (

                <button
                  type="button"
                  className="btn secondary"
                  disabled
                  style={{
                    marginTop: 15,
                    opacity: 0.5,
                    cursor: "not-allowed",
                  }}
                >

                  {module.href
                    ? "Admin Access Required"
                    : module.button}

                </button>

              )}

            </div>

          ))}

        </div>

        {/* DEVELOPMENT STATUS */}

        <div className="admin-notice">

          <b>
            Fintrex Venture – Development Status
          </b>

          <p>
  IPO management, financial analysis,
  automatic scoring, expert ratings,
  research reports, membership management
  and customer enquiry management are
  available for testing.

  AI research integration and live Razorpay
  payments are pending. Final security testing
  and production deployment are in progress
  or awaiting completion.
</p>

        </div>

        {/* FOOTER */}

        <div
          style={{
            marginTop: 30,
            textAlign: "center",
            color: "#94a3b8",
            fontSize: 13,
          }}
        >

          © {new Date().getFullYear()} Fintrex Venture

          {" | "}IPO Research & Analytics

          {" | "}Admin Workspace

        </div>

      </section>

    </main>

  );
}
