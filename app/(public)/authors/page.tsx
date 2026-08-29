import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { getAuthors, getTeachings } from "@/lib/data";

export const metadata: Metadata = { title: "Authors", description: "Meet the WDM teachers, writers, and contributors helping people grow in the Word.", alternates: { canonical: "/authors" } };

export default async function AuthorsPage() {
  const [authors, teachings] = await Promise.all([getAuthors(), getTeachings()]);
  return (
    <>
      <PageHero eyebrow="Teachers & contributors" title={<>Meet the people<br/><em className="text-gold">serving the Word.</em></>} description="WDM authors bring biblical care, lived experience, and a shared commitment to helping people follow Jesus faithfully." compact/>
      <section className="section-block shell"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{authors.map((author, index) => {
        const count = teachings.filter((item) => item.author.id === author.id).length;
        return <article key={author.id} className="group overflow-hidden rounded-[1.25rem] border border-line bg-card"><Link href={`/authors/${author.slug}`} className="relative block aspect-[4/3] overflow-hidden"><Image src={author.image} alt={`Portrait of ${author.name}`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.025]" priority={index === 0}/></Link><div className="p-6"><p className="eyebrow">{author.role}</p><h2 className="mt-3 font-display text-3xl font-semibold">{author.name}</h2><p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">{author.bio}</p><Link href={`/authors/${author.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold">{count} teaching{count === 1 ? "" : "s"} <ArrowRight size={15}/></Link></div></article>;
      })}</div></section>
    </>
  );
}
