import Link from "next/link";
import type { MembershipResult } from "./getMembership";

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MembershipStatus({
  membership,
}: {
  membership: MembershipResult;
}) {

  const { plan, startsAt, endsAt } = membership;

  if (plan === "staff") {
    return null;
  }

  if (plan === "error") {
    return (
      <section className="fv-current-membership">
        <p>
          Unable to load your membership details.
          Please try again later.
        </p>
      </section>
    );
  }

  if (plan === "guest") {
    return (
      <section className="fv-current-membership">

        <h2>Welcome to Fintrex Venture</h2>

        <p>
          Sign in to view your membership status
          and premium research access.
        </p>

        <div className="fv-current-actions">

          <Link href="/login">
            Sign In
          </Link>

          <Link href="/register">
            Create Free Account
          </Link>

        </div>

      </section>
    );
  }

  const isPremium =
    plan === "monthly" || plan === "annual";

  const planName =
    plan === "monthly"
      ? "Monthly Premium"
      : plan === "annual"
        ? "Annual Premium"
        : "Free";

  return (
    <section className="fv-current-membership">

      <p className="fv-current-label">
        YOUR CURRENT MEMBERSHIP
      </p>

      <h2>{planName}</h2>

      <p className="fv-current-status">
        {isPremium
          ? "Active Premium Membership"
          : "Free Membership"}
      </p>

      {isPremium ? (

        <div className="fv-current-dates">

          <div>
            <p>Activation Date</p>
            <strong>{formatDate(startsAt)}</strong>
          </div>

          <div>
            <p>Expiry Date</p>
            <strong>{formatDate(endsAt)}</strong>
          </div>

        </div>

      ) : (

        <p>
          You currently have access to free IPO
          ratings and basic research.
        </p>

      )}

      <div className="fv-current-actions">

        <Link href="/dashboard">
          My Account
        </Link>

        <Link href="/dashboard/payments">
          Payment History
        </Link>

      </div>

    </section>
  );
}