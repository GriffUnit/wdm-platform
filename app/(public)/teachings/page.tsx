import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { PageHero } from "@/components/page-hero";
import { TeachingCard } from "@/components/teaching-card";
import { TeachingFilters } from "@/components/teaching-filters";
import { getSeries, getTeachings, getTopics } from "@/lib/data";
import type { ContentType } from "@/lib/types";

export const metadata: Metadata = { title: "Teachings", description: "Explore the WDM library of biblical articles, videos, audio teachings, and discipleship series.", alternates: { canonical: "/teachings" } };

type Params = { q?: string; type?: string; topic?: string; series?: string; sort?: string };
export default async function TeachingsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const type = (["article","video","audio","mixed"] as string[]).includes(params.type ?? "") ? params.type as ContentType : "everything";
  const [items, topics, allSeries] = await Promise.all([getTeachings({ query: params.q, type, topic: params.topic, series: params.series, sort: params.sort === "oldest" ? "oldest" : "newest" }), getTopics(), getSeries()]);
  return <><PageHero eyebrow="The WDM library" title={<>Teachings for a life<br/><em className="text-gold">with Jesus.</em></>} description="Explore Scripture-rich articles, films, podcasts, and conversations created to form disciples in everyday life." compact/><section className="section-block shell"><TeachingFilters query={params.q} activeType={type} activeTopic={params.topic} activeSeries={params.series} sort={params.sort} topics={topics} series={allSeries}/><div className="mt-8 flex items-center justify-between text-xs text-muted"><p>{items.length} teaching{items.length === 1 ? "" : "s"}</p><p>Published by the WDM editorial team</p></div><div className="mt-7 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{items.length ? items.map((item) => <TeachingCard key={item.id} teaching={item}/>) : <EmptyState/>}</div></section></>;
}
