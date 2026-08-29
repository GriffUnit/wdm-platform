import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, Layers3, Play, Sparkles, Tags } from "lucide-react";
import { NewsletterForm } from "@/components/newsletter-form";
import { SectionHeading } from "@/components/section-heading";
import { TeachingCard } from "@/components/teaching-card";
import { getTeachings } from "@/lib/data";
import { teachingDuration } from "@/lib/utils";

const pathways = [
  { title: "Articles", copy: "Biblical essays for careful reading and reflection.", href: "/read", icon: BookOpen },
  { title: "Video", copy: "Watch teaching, films, and formative conversations.", href: "/watch", icon: Play },
  { title: "Audio", copy: "Carry trusted teaching into the rhythm of your day.", href: "/listen", icon: Headphones },
  { title: "Series", copy: "Follow connected pathways through Scripture.", href: "/series", icon: Layers3 },
  { title: "Topics", copy: "Begin with the question or area shaping your life.", href: "/topics", icon: Tags },
];

export default async function HomePage() {
  const teachings = await getTeachings();
  const featured = teachings.find((item) => item.featured) ?? teachings[0];
  const curated = teachings.filter((item) => item.id !== featured?.id).slice(0, 3);

  return (
    <>
      <section className="home-hero overflow-hidden border-b border-line bg-blue-pale">
        <div className="shell grid min-h-[560px] items-center gap-10 py-12 lg:grid-cols-[.94fr_1.06fr] lg:py-16">
          <div className="relative z-10 max-w-2xl">
            <p className="eyebrow mb-5">Come and grow in the Word</p>
            <h1 className="font-display text-5xl font-semibold leading-[.93] tracking-[-.045em] sm:text-6xl lg:text-[5.25rem]">Rooted in Scripture.<br/><em className="text-gold">Formed for life.</em></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">WDM brings together biblical teaching, media, and discipleship pathways to help you know Christ deeply and follow Him faithfully.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/teachings" className="btn-primary">Explore teachings <ArrowRight size={17}/></Link>
              <Link href="/about" className="btn-secondary">Discover WDM</Link>
            </div>
          </div>
          {featured && (
            <Link href={`/teachings/${featured.slug}`} className="hero-feature group relative min-h-[390px] overflow-hidden rounded-[1.5rem] bg-charcoal shadow-[0_30px_80px_rgba(4,36,76,.2)] sm:min-h-[470px]">
              <Image src={featured.featuredImage} alt={featured.imageAlt} fill sizes="(max-width:1024px) 100vw, 54vw" className="object-cover transition duration-700 group-hover:scale-[1.025]" priority/>
              <div className="absolute inset-0 bg-gradient-to-t from-[#041a36]/95 via-[#082f63]/20 to-transparent"/>
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.08em] text-navy shadow-lg"><Play size={12} fill="currentColor"/>Featured teaching</span>
              <div className="absolute inset-x-6 bottom-6 text-white sm:inset-x-8 sm:bottom-8">
                <p className="text-xs font-bold text-[#a9d0ff]">{featured.author.name} · {teachingDuration(featured)}</p>
                <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[.98] sm:text-5xl">{featured.title}</h2>
                <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-white/72">{featured.excerpt}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold">Begin this teaching <ArrowRight size={15}/></span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="border-b border-line bg-card" aria-labelledby="pathways-title">
        <div className="shell py-9 sm:py-11">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Choose a pathway</p><h2 id="pathways-title" className="mt-2 font-display text-3xl font-semibold">Find your next step in the Word.</h2></div><Link href="/resources" className="inline-flex items-center gap-2 text-sm font-bold text-gold">View all resources <ArrowRight size={15}/></Link></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {pathways.map(({ title, copy, href, icon: Icon }) => (
              <Link key={title} href={href} className="pathway-card group rounded-xl border border-line bg-background p-4">
                <span className="grid size-9 place-items-center rounded-lg bg-blue-pale text-gold"><Icon size={17}/></span>
                <h3 className="mt-4 font-display text-2xl font-semibold group-hover:text-gold">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-muted">{copy}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {featured && <section className="section-block shell"><SectionHeading eyebrow="A place to begin" title="Featured teaching" description="One timely message, selected to help you listen to Scripture and put it into practice."/><TeachingCard teaching={featured} featured priority/></section>}

      <section className="section-block border-y border-line bg-card">
        <div className="shell">
          <SectionHeading eyebrow="Curated for growth" title="Continue in the Word" description="Three recent teachings chosen across reading, watching, and listening." href="/teachings" linkLabel="Browse the full library"/>
          <div className="grid gap-x-7 gap-y-10 md:grid-cols-3">{curated.map((item) => <TeachingCard key={item.id} teaching={item}/>)}</div>
        </div>
      </section>

      <section className="shell py-12 sm:py-16">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-navy px-6 py-12 text-white sm:px-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border border-white/10"/>
          <div className="relative"><Sparkles className="text-[#9dc9ff]"/><p className="eyebrow mt-5 text-[#9dc9ff]">A discipleship rhythm</p><h2 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-none sm:text-5xl">Don’t just collect teaching. Let the Word shape your week.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-white/70">Choose a WDM series, take one teaching at a time, and make room to reflect, pray, and respond with others.</p></div>
          <Link href="/series" className="btn-primary relative mt-7 border-white bg-white text-navy lg:mt-0">Explore series <ArrowRight size={16}/></Link>
        </div>
      </section>

      <section className="border-t border-line bg-blue-pale">
        <div className="shell grid gap-6 py-11 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div><p className="eyebrow">The WDM letter</p><h2 className="mt-2 font-display text-3xl font-semibold">A thoughtful word for the week.</h2><p className="mt-2 text-sm leading-6 text-muted">Selected teaching, Scripture prompts, and ministry news—never noise.</p></div>
          <NewsletterForm/>
        </div>
      </section>
    </>
  );
}
