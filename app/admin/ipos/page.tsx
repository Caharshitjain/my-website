import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveIPO } from "./actions";

export default async function IPOManagement({
  searchParams,
}: {
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/admin");

  const { data: ipos, error } = await supabase
    .from("ipos")
    .select("id, company_name, segment, price_band, rating, status, is_published")
    .order("created_at", { ascending: false });

  return (
    <main className="admin-shell">
      <section className="admin-card wide">

        <div className="admin-top">
          <h2>FinTrex Venture | IPO Management</h2>
          <a href="/admin" className="btn secondary">
            Back to Dashboard
          </a>
        </div>

        <div className="ipo-form-heading">
          <p className="eyebrow">IPO MANAGEMENT</p>
          <h1>Add New IPO</h1>
          <p>Create IPO records and publish your research ratings.</p>
        </div>

        {params.success && (
          <div className="ipo-success">
            IPO saved successfully!
          </div>
        )}

        {params.error && (
          <div className="ipo-error">
            {params.error}
          </div>
        )}

        <form action={saveIPO} className="ipo-entry-form">

          <div className="ipo-field">
            <label>Company Name</label>
            <input name="company_name" required
              placeholder="Enter company name" />
          </div>

          <div className="ipo-field">
            <label>IPO Category</label>
            <select name="segment" required>
              <option value="Mainboard">Mainboard</option>
              <option value="SME">SME</option>
            </select>
          </div>

          <div className="ipo-field">
            <label>Price Band</label>
            <input name="price_band"
              placeholder="₹100 - ₹110" />
          </div>

          <div className="ipo-field">
            <label>Issue Size</label>
            <input name="issue_size"
              placeholder="₹100 Crore" />
          </div>

          <div className="ipo-field">
            <label>Lot Size</label>
            <input name="lot_size" type="number"
              min="1" placeholder="Number of shares" />
          </div>

          <div className="ipo-field">
            <label>IPO Status</label>
            <select name="status">
              <option value="upcoming">Upcoming</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="listed">Listed</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>

          <div className="ipo-field">
            <label>Opening Date</label>
            <input name="open_date" type="date" />
          </div>

          <div className="ipo-field">
            <label>Closing Date</label>
            <input name="close_date" type="date" />
          </div>

          <div className="ipo-field">
            <label>Listing Date</label>
            <input name="listing_date" type="date" />
          </div>

          <div className="ipo-field">
            <label>Expert Rating</label>
            <select name="rating">
              <option value="">Select Rating</option>
              <option value="AA+">AA+</option>
              <option value="AA">AA</option>
              <option value="A">A</option>
              <option value="BB+">BB+</option>
              <option value="BB">BB</option>
              <option value="B">B</option>
              <option value="C">C</option>
            </select>
          </div>

          <div className="ipo-field full-width">
            <label>Free Research Summary</label>
            <textarea name="free_summary" rows={5}
              placeholder="Enter your IPO research summary..." />
          </div>

          <div className="ipo-form-buttons full-width">
            <button type="submit" name="intent"
              value="draft" className="btn secondary">
              Save as Draft
            </button>

            <button type="submit" name="intent"
              value="publish" className="btn primary">
              Publish IPO
            </button>
          </div>

        </form>

        <div className="ipo-records">
          <h2>Existing IPO Records</h2>

          {error && <p>Unable to load IPO records.</p>}

          <div className="ipo-table-scroll">
            <table className="admin-ipo-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Category</th>
                  <th>Price Band</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Visibility</th>
                </tr>
              </thead>

              <tbody>
                {ipos?.map((ipo) => (
                  <tr key={ipo.id}>
                    <td>{ipo.company_name}</td>
                    <td>{ipo.segment}</td>
                    <td>{ipo.price_band || "-"}</td>
                    <td>{ipo.rating || "-"}</td>
                    <td>{ipo.status}</td>
                    <td>
                      {ipo.is_published ? "Published" : "Draft"}
                    </td>
                  </tr>
                ))}

                {!error && !ipos?.length && (
                  <tr>
                    <td colSpan={6}>No IPO records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </main>
  );
}
