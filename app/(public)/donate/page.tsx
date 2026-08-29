import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CalendarHeart, Film, HeartHandshake, Mail, Radio, ShieldCheck, UsersRound } from "lucide-react";
import { DonationPanel } from "@/components/donation-panel";

export const metadata: Metadata = {
  title: "Donate",
  description: "Learn how generosity helps WDM share biblical teaching, create discipleship media, and serve people around the world.",
  alternates: { canonical: "/donate" },
};

const impact = [
  [BookOpen, "Biblical teaching", "Researching, writing, and publishing trustworthy resources that remain free to explore."],
  [Film, "Media production", "Creating thoughtful video and audio teaching for people wherever they learn best."],
  [Radio, "Outreach", "Helping Scripture-rich content reach new listeners, readers, churches, and communities."],
  [CalendarHeart, "Gatherings", "Supporting accessible events and formative spaces for prayer, learning, and conversation."],
  [UsersRound, "Discipleship", "Building connected pathways that help people practice the teaching of Jesus together."],
];

export default function DonatePage() {
  return (
    <>
      <section className="donate-hero border-b border-line bg-blue-pale">
        <div className="shell grid items-center gap-10 py-14 lg:grid-cols-[1fr_440px] lg:py-20">
          <div>
            <p className="eyebrow">Generosity that helps people grow</p>
            <h1 className="mt-5 max-w-4xl font-display text-5xl font-semibold leading-[.93] tracking-[-.04em] sm:text-7xl">Together, we can share the Word <em className="text-gold">with more people.</em></h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">Giving to WDM helps create and share biblical teaching, media, gatherings, and discipleship resources designed to serve people freely and faithfully.</p>
            <blockquote className="mt-8 max-w-2xl border-l-2 border-gold pl-5 font-display text-2xl italic leading-8">“For where your treasure is, there your heart will be also.” <cite className="mt-2 block font-sans text-xs not-italic text-muted">Matthew 6:21</cite></blockquote>
          </div>
          <DonationPanel/>
        </div>
      </section>

      <section className="section-block shell">
        <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
          <div><p className="eyebrow">What your generosity supports</p><h2 className="mt-4 font-display text-4xl font-semibold leading-none sm:text-5xl">Every gift helps make discipleship more accessible.</h2><p className="mt-5 text-sm leading-7 text-muted">WDM is committed to using generosity with care, focus, and gratitude. The areas below describe the work gifts are intended to support once giving is connected.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">{impact.map(([Icon, title, copy]) => { const ImpactIcon = Icon as typeof BookOpen; return <div key={title as string} className="rounded-xl border border-line bg-card p-5"><span className="grid size-10 place-items-center rounded-lg bg-blue-pale text-gold"><ImpactIcon size={18}/></span><h3 className="mt-4 font-display text-2xl font-semibold">{title as string}</h3><p className="mt-2 text-xs leading-6 text-muted">{copy as string}</p></div>; })}</div>
        </div>
      </section>

      <section className="border-y border-line bg-card">
        <div className="shell grid gap-7 py-12 md:grid-cols-3">
          <div><ShieldCheck className="text-gold"/><h2 className="mt-4 font-display text-2xl font-semibold">Responsible stewardship</h2><p className="mt-2 text-sm leading-6 text-muted">Clear ministry priorities and thoughtful oversight will guide how every future gift is used.</p></div>
          <div><HeartHandshake className="text-gold"/><h2 className="mt-4 font-display text-2xl font-semibold">No pressure</h2><p className="mt-2 text-sm leading-6 text-muted">Giving is always voluntary. We want generosity to be prayerful, joyful, and never manipulative.</p></div>
          <div><Mail className="text-gold"/><h2 className="mt-4 font-display text-2xl font-semibold">Alternative giving</h2><p className="mt-2 text-sm leading-6 text-muted">For future bank transfer, legacy, or organizational giving enquiries, contact our team directly.</p><Link href="/contact" className="mt-3 inline-flex text-sm font-bold text-gold">Contact WDM</Link></div>
        </div>
      </section>

      <section className="shell py-12 text-center sm:py-16"><p className="eyebrow">Thank you</p><h2 className="mx-auto mt-3 max-w-3xl font-display text-4xl font-semibold leading-none sm:text-5xl">Prayer, sharing, service, and generosity all help this ministry grow.</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted">If giving is not your next step, you can still partner with WDM by sharing a teaching, praying for the work, or inviting someone to grow in the Word.</p><Link href="/teachings" className="btn-secondary mt-7">Share a teaching</Link></section>
    </>
  );
}
