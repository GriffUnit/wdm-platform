import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { SeriesCard } from "@/components/series-card";
import { getSeries } from "@/lib/data";
export const metadata: Metadata = { title:"Teaching Series", description:"Follow connected WDM teaching pathways for intentional Christian formation.", alternates:{canonical:"/series"} };
export default async function SeriesPage() { const items = await getSeries(); return <><PageHero eyebrow="Teaching pathways" title={<>Grow with<br/><em className="text-gold">intention.</em></>} description="Each WDM series gathers connected teachings into a guided journey through Scripture, practice, and shared reflection." compact/><section className="section-block shell"><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map((item) => <SeriesCard key={item.id} item={item}/>)}</div></section></>; }
