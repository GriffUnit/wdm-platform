import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Series } from "@/lib/types";

export function SeriesCard({ item }: { item: Series }) {
  return (
    <article className="group overflow-hidden rounded-[1.4rem] border border-line bg-card">
      <Link href={`/series/${item.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <Image src={item.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.035]"/>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 to-transparent" />
        <span className="absolute bottom-4 left-4 rounded-full bg-ivory/90 px-3 py-1 text-xs font-bold text-charcoal">{item.teachingCount} teachings</span>
      </Link>
      <div className="p-6">
        <p className="eyebrow">Teaching series</p>
        <h3 className="mt-3 font-display text-3xl font-semibold leading-none"><Link href={`/series/${item.slug}`}>{item.title}</Link></h3>
        <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
        <Link href={`/series/${item.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold">Begin the series <ArrowRight size={15}/></Link>
      </div>
    </article>
  );
}
