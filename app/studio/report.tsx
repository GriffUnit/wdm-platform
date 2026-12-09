import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import ReaderMap from "./reader-map";
import type { LocationRow } from "./analytics-model";
export default async function Report() {
  const db = createSupabaseAdminClient()!;
  const { data, error } = await db.rpc("studio_readership");
  if (error || !data)
    return (
      <p role="alert">
        Readership is unavailable. Check the studio readership migration and
        database connection.
      </p>
    );
  const { views, visitors, average, reads, locations } = data as {
    views: number;
    visitors: number;
    average: number;
    reads: { path: string; title: string; opens: number; average: number }[];
    locations: LocationRow[];
  };
  return (
    <>
      <small>Last 30 days</small>
      <h2>Readership</h2>
      <div className="bar">
        {[
          ["Page views", views],
          ["Estimated daily unique visitors", visitors],
          ["Active time per article open", average + "s"],
        ].map(([label, value]) => (
          <div key={label} className="panel">
            <small>{label}</small>
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <h3>Article readership</h3>
      <table>
        <thead>
          <tr>
            <th>Article</th>
            <th>Opens</th>
            <th>Active time / open</th>
          </tr>
        </thead>
        <tbody>
          {reads.map((r) => (
            <tr key={r.path}>
              <td>{r.title}</td>
              <td>{r.opens}</td>
              <td>{r.average}s</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!reads.length && <p>No article opens recorded yet.</p>}
      <ReaderMap locations={locations} />
      <h3>Reader locations</h3>
      <table>
        <thead>
          <tr>
            <th>Country</th>
            <th>Approximate city</th>
            <th>Views</th>
          </tr>
        </thead>
        <tbody>
          {locations.map((l) => (
            <tr key={l.country + l.city}>
              <td>{l.country}</td>
              <td>{l.city}</td>
              <td>{l.views}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!locations.length && <p>No reader locations recorded yet.</p>}
    </>
  );
}
