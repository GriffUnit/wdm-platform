"use client";

import { useEffect } from "react";
import Link from "next/link";
import { House, RotateCcw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main id="main" className="shell flex min-h-[70vh] items-center justify-center py-24">
      <section className="max-w-2xl text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-5 font-display text-5xl font-semibold leading-none sm:text-7xl">We could not open<br/><em className="text-gold">this page just now.</em></h1>
        <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-muted">Your place is safe. Try the page again, or return home and continue exploring.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary"><RotateCcw size={16}/>Try again</button>
          <Link href="/" className="btn-secondary"><House size={16}/>Return home</Link>
        </div>
        {error.digest && <p className="mt-8 text-[11px] text-muted">Reference: {error.digest}</p>}
      </section>
    </main>
  );
}
