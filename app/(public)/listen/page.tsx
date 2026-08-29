import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Headphones } from "lucide-react";
import { AudioPlayButton } from "@/components/audio/audio-play-button";
import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import { TeachingFilters } from "@/components/teaching-filters";
import { getSeries, getTeachings, getTopics } from "@/lib/data";

export const metadata: Metadata = { title: "Listen", description: "Listen to WDM podcasts and audio teachings for discipleship in everyday life.", alternates: { canonical: "/listen" } };
type Params = { q?: string; topic?: string; series?: string; sort?: string };
export default async function ListenPage({ searchParams }: { searchParams: Promise<Params> }) { const params = await searchParams; const [items, topics, allSeries] = await Promise.all([getTeachings({ query: params.q, type: "audio", topic: params.topic, series: params.series, sort: params.sort === "oldest" ? "oldest" : "newest" }), getTopics(), getSeries()]); return <><PageHero eyebrow="WDM Listen" title={<>Carry the teaching<br/><em className="text-gold">with you.</em></>} description="Podcasts and audio teachings for commutes, walks, quiet mornings, and shared reflection." compact/><section className="section-block shell"><TeachingFilters query={params.q} activeTopic={params.topic} activeSeries={params.series} sort={params.sort} topics={topics} series={allSeries} basePath="/listen" lockType/><div className="mt-10 grid gap-5">{items.length ? items.map((item,index) => <article key={item.id} className="grid gap-6 rounded-[1.25rem] border border-line bg-card p-5 sm:grid-cols-[140px_1fr_auto] sm:items-center"><Link href={`/teachings/${item.slug}`} className="relative aspect-square overflow-hidden rounded-xl"><Image src={item.featuredImage} alt={item.imageAlt} fill sizes="140px" className="object-cover"/></Link><div><p className="eyebrow flex items-center gap-2"><Headphones size={13}/>Episode {String(index + 1).padStart(2,"0")} · {item.mediaMinutes} min</p><h2 className="mt-3 font-display text-3xl font-semibold leading-none"><Link href={`/teachings/${item.slug}`}>{item.title}</Link></h2><p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{item.excerpt}</p><p className="mt-3 text-xs font-semibold">{item.author.name}</p></div><div className="sm:justify-self-end"><AudioPlayButton teaching={item}/></div></article>) : <EmptyState href="/listen"/>}</div></section></>; }
