import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { TopicCard } from "@/components/topic-card";
import { getTeachings, getTopics } from "@/lib/data";
export const metadata:Metadata={title:"Topics",description:"Browse WDM teachings by discipleship topic.",alternates:{canonical:"/topics"}};
export default async function TopicsPage(){const [items,teachings]=await Promise.all([getTopics(),getTeachings()]);return <><PageHero eyebrow="Explore the library" title={<>Find a place<br/><em className="text-gold">to grow.</em></>} description="Browse biblical teaching by the questions, practices, and relationships shaping your discipleship." compact/><section className="section-block shell"><div className="grid gap-x-12 lg:grid-cols-2">{items.map((item)=><TopicCard key={item.id} item={item} count={teachings.filter((teaching)=>teaching.topics.some((topic)=>topic.id===item.id)).length}/>)}</div></section></>;}
