import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";

export function DonationInvitation() {
  return (
    <section className="donation-invitation" aria-labelledby="donation-invitation-title">
      <div className="donation-heart" aria-hidden="true"><span/><Heart size={22} fill="currentColor"/></div>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">Help the Word travel further</p>
        <h2 id="donation-invitation-title" className="mt-2 font-display text-3xl font-semibold leading-none">Share biblical teaching. Form disciples.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Your generosity helps WDM create and share trustworthy biblical teaching so more people can grow in Christ, wherever they are.</p>
      </div>
      <Link href="/donate" className="btn-primary shrink-0">Support the ministry <ArrowRight size={16}/></Link>
    </section>
  );
}
