import { getCurrentUser } from "@/lib/auth";
import { getAdminTeachings } from "@/lib/admin-data";
import { getAuthors, getSeries } from "@/lib/data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { Account, Remove } from "./controls";
import Editor from "./editor";
import Report from "./report";
import "./studio.css";
export const metadata = {
  title: "Publisher Studio",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Studio({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    edit?: string;
    q?: string;
    status?: string;
  }>;
}) {
  const user = await getCurrentUser();
  const { tab, edit, q = "", status = "" } = await searchParams;
  if (!user)
    return (
      <main id="main" className="studio-entry">
        <div className="studio-spread">
          <section className="studio-cover" aria-labelledby="studio-title">
            <div className="studio-imprint">
              <span aria-hidden="true">W</span> Word Discipleship Movement
            </div>
            <div className="studio-cover-copy">
              <span className="studio-kicker">Editorial workspace</span>
              <h1 id="studio-title">
                Publisher
                <br />
                <em>Studio</em>
              </h1>
              <p>
                Prepare a teaching, continue a series, or see where your words
                are being read.
              </p>
            </div>
            <svg
              className="studio-pages"
              aria-hidden="true"
              viewBox="0 0 400 115"
              fill="none"
            >
              {Array.from({ length: 7 }, (_, i) => (
                <path
                  key={i}
                  d={`M8 ${22 + i * 6} Q110 ${-9 + i * 5} 200 ${63 + i * 6} Q290 ${-9 + i * 5} 392 ${22 + i * 6}`}
                  stroke="currentColor"
                />
              ))}
            </svg>
          </section>
          <section className="studio-form-box" aria-labelledby="login-title">
            <span className="studio-kicker">Administrator access</span>
            <h2 id="login-title">Sign in</h2>
            <p className="studio-intro">Use your WDM administrator account.</p>
            <Account mode="login" />
            <a className="studio-return" href="/">
              ← Back to WDM
            </a>
          </section>
        </div>
      </main>
    );
  if (user.role !== "admin")
    return (
      <main className="publisher narrow">
        <h1>Publisher Studio</h1>
        <p>This account does not have administrator access.</p>
        <Account mode="exit" />
      </main>
    );
  const db = createSupabaseAdminClient();
  const sections = ["Articles", "Readership", "Account"];
  const active = sections.includes(tab || "") ? tab : "Articles";
  async function content() {
    if (active === "Account")
      return <Account email={user?.email} mode="settings" />;
    if (!db)
      return (
        <p>
          Connect the Supabase service role on the server to enable publishing.
        </p>
      );
    if (active === "Readership") return <Report />;
    const items = await getAdminTeachings();
    if (edit) {
      const item = items.find((a) => a.id === edit);
      if (!item && edit !== "new") return <p>Article not found.</p>;
      const [authors, series] = await Promise.all([getAuthors(), getSeries()]);
      return (
        <>
          <a href="/studio">← All articles</a>
          <Editor
            key={edit}
            teaching={item}
            authors={authors}
            series={series}
          />
        </>
      );
    }
    const results = items.filter(
      (a) =>
        (!status || a.status === status) &&
        a.title.toLowerCase().includes(q.toLowerCase()),
    );
    return (
      <>
        <div className="bar">
          <h2>Articles</h2>
          <a className="btn-primary" href="/studio?edit=new">
            + New article
          </a>
        </div>
        <form className="bar">
          <input
            aria-label="Search titles"
            name="q"
            placeholder="Search article titles"
            defaultValue={q}
          />
          <select
            name="status"
            aria-label="Publication status"
            defaultValue={status}
          >
            <option value="">All statuses</option>
            {["draft", "published", "scheduled", "archived"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button>Filter</button>
        </form>
        {results.map((a) => (
          <article className="bar entry" key={a.id}>
            <div className="grow">
              <small>
                {a.status} ·{" "}
                {a.series
                  ? a.series.title + " · Part " + a.seriesOrder
                  : "Standalone"}
              </small>
              <h3>
                <a href={"/studio?edit=" + a.id}>{a.title}</a>
              </h3>
            </div>
            {a.status === "published" && (
              <a href={"/teachings/" + a.slug}>View</a>
            )}
            <a href={"/studio?edit=" + a.id}>Edit</a>
            <Remove id={a.id} title={a.title} />
          </article>
        ))}
        {!results.length && <p>No matching articles.</p>}
      </>
    );
  }
  return (
    <main className="publisher">
      <header className="bar">
        <div>
          <small>WORD DISCIPLESHIP MOVEMENT</small>
          <h1>Publisher Studio</h1>
        </div>
        <a href="/">Visit WDM ↗</a>
        <Account mode="exit" />
      </header>
      <nav>
        {sections.map((t) => (
          <a
            key={t}
            aria-current={active === t ? "page" : undefined}
            href={"/studio?tab=" + t}
          >
            {t}
          </a>
        ))}
      </nav>
      {await content()}
    </main>
  );
}
