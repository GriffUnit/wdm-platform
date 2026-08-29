import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import { TeachingCard } from "@/components/teaching-card";
import { TeachingFilters } from "@/components/teaching-filters";
import { getSeries, getTeachings, getTopics } from "@/lib/data";

export const metadata: Metadata = { title: "Read", description: "Editorial biblical essays and articles for thoughtful Christian discipleship.", alternates: { canonical: "/read" } };
type Params = { q?: string; topic?: string; series?: string; sort?: string };
export default async function ReadPage({ searchParams }: { searchParams: Promise<Params> }) { const params = await searchParams; const [items, topics, allSeries] = await Promise.all([getTeachings({ query: params.q, type: "article", topic: params.topic, series: params.series, sort: params.sort === "oldest" ? "oldest" : "newest" }), getTopics(), getSeries()]); return <><PageHero eyebrow="WDM Read" title={<>Ideas worth<br/><em className="text-gold">dwelling with.</em></>} description="Unhurried biblical essays for careful thought, prayerful reflection, and faithful action." compact/><section className="section-block shell">{items[0] && <div className="mb-14"><TeachingCard teaching={items[0]} featured priority/></div>}<TeachingFilters query={params.q} activeTopic={params.topic} activeSeries={params.series} sort={params.sort} topics={topics} series={allSeries} basePath="/read" lockType/><div className="mt-10 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{items.length ? items.slice(1).map((item) => <TeachingCard key={item.id} teaching={item}/>) : <EmptyState href="/read"/>}</div></section></>; }
