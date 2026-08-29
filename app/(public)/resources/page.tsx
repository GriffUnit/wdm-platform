import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Headphones, Layers3, Play, Tags, UsersRound } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Resources", description: "Find WDM articles, videos, audio, series, topics, authors, and gatherings in one place.", alternates: { canonical: "/resources" } };

const resources = [
  [BookOpen, "Articles", "Unhurried biblical essays for reflection, study, and faithful practice.", "/read"],
  [Play, "Video teachings", "Sermons, films, and conversations to watch alone or together.", "/watch"],
  [Headphones, "Audio", "Podcasts and teachings for commutes, walks, and quiet mornings.", "/listen"],
  [Layers3, "Teaching series", "Connected lessons designed to guide a deeper discipleship journey.", "/series"],
  [Tags, "Topics", "Start with the question, practice, or relationship shaping your life.", "/topics"],
  [UsersRound, "Authors", "Meet WDM teachers, writers, and ministry contributors.", "/authors"],
  [CalendarDays, "Events", "Join Scripture-centred gatherings online and in person.", "/events"],
];

export default function ResourcesPage() {
  return <><PageHero eyebrow="WDM resources" title={<>A clear path to<br/><em className="text-gold">your next step.</em></>} description="Read, watch, listen, or follow a guided series. Every pathway is designed to help you know Scripture and live it with others." compact/><section className="section-block shell"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{resources.map(([Icon, title, copy, href]) => { const ResourceIcon = Icon as typeof BookOpen; return <Link key={title as string} href={href as string} className="pathway-card group rounded-[1.25rem] border border-line bg-card p-6"><span className="grid size-11 place-items-center rounded-xl bg-blue-pale text-gold"><ResourceIcon size={20}/></span><h2 className="mt-5 font-display text-3xl font-semibold group-hover:text-gold">{title as string}</h2><p className="mt-3 text-sm leading-7 text-muted">{copy as string}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold">Explore <ArrowRight size={15}/></span></Link>; })}</div></section></>;
}
