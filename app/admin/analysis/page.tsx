
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import FinancialCalculator from "./FinancialCalculator";

export default async function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{
    ipo?: string;
    success?: string;
  }>;
}) {

  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  const { data: ipos, error: ipoError } = await supabase
    .from("ipos")
    .select("id, company_name, segment")
    .order("company_name");

  if (ipoError) {
    throw new Error("Unable to load IPO records.");
  }

  const selectedIPO = ipos?.find(
    (ipo) => ipo.id === params.ipo
  );

  const initialValues: Record<string, string> = {};

  let savedVersion = "new";

  if (selectedIPO) {

    const { data: financials, error } = await supabase
      .from("ipo_financials")
      .select("*")
      .eq("ipo_id", selectedIPO.id)
      .maybeSingle();

    if (error) {
      throw new Error("Unable to load financial analysis.");
    }

    if (financials) {

      savedVersion = String(financials.updated_at);

      const mapping: Record<string, string> = {

        revenue1: "revenue1",
        revenue2: "revenue2",
        revenue3: "revenue3",

        pat1: "pat1",
        pat2: "pat2",
        pat3: "pat3",

        ebitda: "ebitda",
        ebit: "ebit",

        debt: "debt",
        equity: "equity",

        averageEquity: "average_equity",
        capital: "capital_employed",

        eps: "pre_ipo_eps",
        postEps: "post_ipo_eps",
        price: "upper_price_band",
        industryPE: "industry_pe",

        gmp: "gmp",

        qib: "qib_subscription",
        nii: "nii_subscription",
        retail: "retail_subscription",

        score_financial: "score_financial",
        score_valuation: "score_valuation",
        score_demand: "score_demand",
        score_gmp: "score_gmp",
        score_growth: "score_growth",
        score_governance: "score_governance",

        expert_rating: "expert_rating",
        expert_remarks: "expert_remarks",

      };

      for (
        const [key, column]
        of Object.entries(mapping)
      ) {

        initialValues[key] = String(
          financials[column] ?? ""
        );
      }
    }
  }

  return (

    <main className="ipo-home">

      <div className="research-container">

        <a href="/admin" className="research-link">
          ← Back to Admin Dashboard
        </a>

        <section className="research-header">

          <div>

            <p className="section-tag">
              FINTREX VENTURE ADMIN
            </p>

            <h1>
              IPO Financial Analysis & Rating Engine
            </h1>

            <p>
              Financial analysis, valuation,
              IPO ratings and listing outlook.
            </p>

          </div>

        </section>

        {params.success === "1" && selectedIPO && (

          <p className="research-success">

            Financial analysis and rating
            saved successfully.

          </p>

        )}

        <section className="research-summary">

          <h2>Select IPO</h2>

          <form
            action="/admin/analysis"
            method="get"
            className="research-admin-form"
          >

            <select
              name="ipo"
              defaultValue={params.ipo || ""}
              required
            >

              <option value="">
                Select Company
              </option>

              {ipos?.map((ipo) => (

                <option
                  key={ipo.id}
                  value={ipo.id}
                >

                  {ipo.company_name} - {ipo.segment}

                </option>

              ))}

            </select>

            <button
              className="btn primary"
              type="submit"
            >

              Load Financial Analysis →

            </button>

          </form>

        </section>

        {selectedIPO && (

          <>

            <section className="research-summary">

              <p className="section-tag">
                SELECTED IPO
              </p>

              <h2>
                {selectedIPO.company_name}
              </h2>

              <p>
                {selectedIPO.segment} IPO
              </p>

            </section>

            <FinancialCalculator
              key={`${selectedIPO.id}-${savedVersion}`}
              ipoId={selectedIPO.id}
              initialValues={initialValues}
            />

          </>

        )}

      </div>

    </main>

  );
}
