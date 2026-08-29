import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Event } from "@/lib/types";
import { eventIsPast, formatDate } from "@/lib/utils";

export function EventCard({ event, priority = false }: { event: Event; priority?: boolean }) {
  const past = eventIsPast(event.endsAt);
  return (
    <article className="group grid overflow-hidden rounded-[1.4rem] border border-line bg-card sm:grid-cols-[.85fr_1.15fr]">
      <Link href={`/events/${event.slug}`} className="relative min-h-64 overflow-hidden">
        <Image src={event.image} alt={event.imageAlt} fill sizes="(max-width: 640px) 100vw, 42vw" className="object-cover transition duration-700 group-hover:scale-[1.035]" priority={priority}/>
        <div className="absolute left-4 top-4 grid min-w-16 rounded-xl bg-ivory p-2 text-center text-charcoal shadow-lg"><span className="text-[10px] font-bold uppercase tracking-widest">{formatDate(event.startsAt, "MMM")}</span><span className="font-display text-3xl font-semibold leading-none">{formatDate(event.startsAt, "dd")}</span></div>
      </Link>
      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex flex-wrap gap-2"><span className="media-type">{event.format}</span>{past && <span className="media-type">Past event</span>}</div>
        <h3 className="mt-5 font-display text-3xl font-semibold leading-none"><Link href={`/events/${event.slug}`}>{event.title}</Link></h3>
        <p className="mt-4 text-sm leading-7 text-muted">{event.excerpt}</p>
        <p className="mt-5 flex items-center gap-2 text-xs font-semibold"><MapPin size={15} className="text-gold"/>{event.venue} · {event.city}</p>
        <Link href={`/events/${event.slug}`} className="mt-auto pt-7 inline-flex items-center gap-2 text-sm font-bold">{past ? "View event" : "Event details"}<ArrowRight size={15}/></Link>
      </div>
    </article>
  );
}
