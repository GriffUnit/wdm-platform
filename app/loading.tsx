export default function RootLoading() {
  return (
    <main id="main" className="shell min-h-screen animate-pulse py-28" aria-label="Loading page">
      <div className="h-3 w-28 rounded-full bg-soft" />
      <div className="mt-8 h-16 max-w-3xl rounded-2xl bg-soft sm:h-24" />
      <div className="mt-6 h-5 max-w-2xl rounded-full bg-soft" />
      <div className="mt-16 grid gap-7 md:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="aspect-[4/3] rounded-[1.25rem] bg-soft" />)}
      </div>
      <span className="sr-only">Loading WDM content…</span>
    </main>
  );
}
