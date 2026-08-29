"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f6f9fd", color: "#10233f", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center" }}>
          <div><p style={{ letterSpacing: ".18em", textTransform: "uppercase", fontSize: ".75rem" }}>WDM</p><h1 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(2.5rem,8vw,5rem)", maxWidth: "700px", margin: "1rem auto" }}>A quiet interruption.</h1><p>We could not load the platform. Please try once more.</p><button onClick={reset} style={{ marginTop: "1.5rem", border: 0, borderRadius: "999px", background: "#082f63", color: "white", padding: ".9rem 1.3rem", fontWeight: 700 }}>Try again</button></div>
        </main>
      </body>
    </html>
  );
}
