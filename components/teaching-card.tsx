import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MediaType } from "@/components/media-type";
import type { Teaching } from "@/lib/types";
import { cn, formatDate, teachingDuration } from "@/lib/utils";

export function TeachingCard({ teaching, featured = false, priority = false }: { teaching: Teaching; featured?: boolean; priority?: boolean }) {
  return (
    <article className={cn("teaching-card group", featured ? "teaching-card--featured" : "teaching-card--standard overflow-hidden rounded-[1.2rem] border border-line bg-card")}>
      <Link href={`/teachings/${teaching.slug}`} className={cn("teaching-card__image", !featured && "rounded-none")} aria-label={teaching.title}>
        <Image src={teaching.featuredImage} alt={teaching.imageAlt} fill sizes={featured ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 768px) 100vw, 33vw"} className="object-cover transition duration-700 group-hover:scale-[1.035]" priority={priority}/>
        <div className="absolute left-4 top-4"><MediaType type={teaching.contentType}/></div>
        {(teaching.contentType === "video" || teaching.contentType === "audio") && <span className="absolute bottom-4 right-4 rounded-full bg-charcoal/85 px-2.5 py-1 text-xs font-semibold text-ivory backdrop-blur">{teachingDuration(teaching)}</span>}
      </Link>
      <div className={featured ? "pt-5" : "p-5"}>
        <div className="flex items-center gap-2 text-xs text-muted"><span>{teaching.author.name}</span><span aria-hidden>·</span><time dateTime={teaching.publishedAt}>{formatDate(teaching.publishedAt)}</time></div>
        <h3 className={cn("mt-3 font-display font-semibold leading-[1.05] transition-colors group-hover:text-gold", featured ? "text-4xl sm:text-5xl" : "text-3xl")}> <Link href={`/teachings/${teaching.slug}`}>{teaching.title}</Link></h3>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">{teaching.excerpt}</p>
        <div className="mt-5 flex items-center justify-between text-xs font-bold uppercase tracking-[.08em]"><span>{teaching.contentType === "article" ? teachingDuration(teaching) : teaching.scriptureReferences[0]}</span><ArrowUpRight size={16}/></div>
      </div>
    </article>
  );
}
