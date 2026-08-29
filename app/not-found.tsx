import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-screen flex-col justify-between py-8">
      <Logo />
      <section className="mx-auto max-w-3xl py-20 text-center">
        <p className="eyebrow">404 · Page not found</p>
        <h1 className="mt-5 font-display text-6xl font-semibold leading-none sm:text-8xl">This path ends here,<br/><em className="text-gold">but the journey does not.</em></h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-muted">The page may have moved or the address may be incomplete. Return to the teaching library or search the Word.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/teachings" className="btn-primary"><ArrowLeft size={16}/>Browse teachings</Link>
          <Link href="/search" className="btn-secondary"><Search size={16}/>Search WDM</Link>
        </div>
      </section>
      <p className="text-center text-xs text-muted">WDM — Word Discipleship Movement</p>
    </main>
  );
}
