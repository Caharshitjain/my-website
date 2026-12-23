
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AIResearchPanel from "./AIResearchPanel";

export default async function AIResearchPage() {

  const supabase = await createClient();

  // VERIFY USER

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // VERIFY ADMIN ACCESS

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  // LOAD IPO RECORDS

  const { data: ipos, error } = await supabase
    .from("ipos")
    .select("id, company_name, segment")
    .order("company_name");

  if (error) {
    throw new Error("Unable to load IPO records.");
  }

  return (

    <main className="ipo-home">

      <div className="research-container">

        <a
          href="/admin"
          className="research-link"
        >
          ← Back to Admin Dashboard
        </a>

        <section className="research-header">

          <div>

            <p className="section-tag">
              FINTREX VENTURE AI
            </p>

            <h1>AI Research Centre</h1>

            <p>
              AI-powered IPO research,
              financial analysis, valuation,
              risk assessment and listing outlook.
            </p>

          </div>

        </section>

        <AIResearchPanel ipos={ipos || []} />

      </div>

    </main>

  );
}
    