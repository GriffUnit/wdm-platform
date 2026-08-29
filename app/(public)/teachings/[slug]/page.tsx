import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookMarked, CalendarDays, Clock3, MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { AudioPlayer } from "@/components/audio/audio-player";
import { Comments } from "@/components/comments";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DonationInvitation } from "@/components/donation-invitation";
import { JsonLd } from "@/components/json-ld";
import { MediaType } from "@/components/media-type";
import { ReadingProgress } from "@/components/reading-progress";
import { ShareButtons } from "@/components/share-buttons";
import { TeachingCard } from "@/components/teaching-card";
import { getCommentsForTeaching, getRelated, getTeachingBySlug, getTeachings } from "@/lib/data";
import { sanitizeRichText } from "@/lib/sanitize";
import { absoluteUrl, formatDate, getYouTubeEmbedUrl, teachingDuration } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getTeachings()).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const teaching = await getTeachingBySlug(slug);
  if (!teaching) return { title: "Teaching not found", openGraph: { images: [] }, twitter: { images: [] } };
  const title = teaching.seoTitle || teaching.title;
  const description = teaching.seoDescription || teaching.excerpt;
  const image = teaching.socialImage || teaching.featuredImage;
  return {
    title,
    description,
    alternates: { canonical: `/teachings/${teaching.slug}` },
    openGraph: { type: "article", title, description, url: `/teachings/${teaching.slug}`, publishedTime: teaching.publishedAt, modifiedTime: teaching.updatedAt, authors: [teaching.author.name], tags: teaching.topics.map((topic) => topic.name), images: [{ url: image, alt: teaching.imageAlt }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function TeachingPage({ params }: Props) {
  const { slug } = await params;
  const teaching = await getTeachingBySlug(slug);
  if (!teaching) notFound();
  const [related, teachingComments] = await Promise.all([getRelated(teaching), getCommentsForTeaching(teaching.id)]);
  const embedUrl = getYouTubeEmbedUrl(teaching.videoUrl);
  const pageUrl = absoluteUrl(`/teachings/${teaching.slug}`);
  const schemaType = teaching.contentType === "video" ? "VideoObject" : teaching.contentType === "audio" ? "AudioObject" : "Article";
  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    headline: teaching.title,
    name: teaching.title,
    description: teaching.excerpt,
    url: pageUrl,
    image: teaching.featuredImage,
    datePublished: teaching.publishedAt,
    dateModified: teaching.updatedAt,
    author: { "@type": "Person", name: teaching.author.name, url: absoluteUrl(`/authors/${teaching.author.slug}`) },
    publisher: { "@type": "Organization", name: "Word Discipleship Movement", url: absoluteUrl() },
    ...(teaching.contentType === "video" ? { thumbnailUrl: teaching.featuredImage, uploadDate: teaching.publishedAt, embedUrl: embedUrl ?? teaching.videoUrl, duration: teaching.mediaMinutes ? `PT${teaching.mediaMinutes}M` : undefined } : {}),
    ...(teaching.contentType === "audio" ? { contentUrl: teaching.audioUrl, duration: teaching.audioDuration ? `PT${Math.floor(teaching.audioDuration / 60)}M${teaching.audioDuration % 60}S` : undefined } : {}),
  };

  return (
    <>
      <JsonLd data={[structuredData, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl() }, { "@type": "ListItem", position: 2, name: "Teachings", item: absoluteUrl("/teachings") }, { "@type": "ListItem", position: 3, name: teaching.title, item: pageUrl }] }]}/>
      {(teaching.contentType === "article" || teaching.contentType === "mixed") && <ReadingProgress/>}
      <article>
        <header className="border-b border-line bg-blue-pale py-12 sm:py-18">
          <div className="shell">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Teachings", href: "/teachings" }, { label: teaching.title }]}/>
            <div className="max-w-5xl"><MediaType type={teaching.contentType}/><h1 className="mt-6 font-display text-5xl font-semibold leading-[.93] tracking-[-.035em] sm:text-7xl lg:text-8xl">{teaching.title}</h1>{teaching.subtitle && <p className="mt-5 max-w-3xl font-display text-2xl italic leading-8 text-muted sm:text-3xl">{teaching.subtitle}</p>}<p className="mt-6 max-w-3xl text-sm leading-7 text-muted sm:text-base">{teaching.excerpt}</p></div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-xs text-muted">
              <Link href={`/authors/${teaching.author.slug}`} className="flex items-center gap-2 font-bold text-foreground"><Image src={teaching.author.image} alt="" width={32} height={32} className="size-8 rounded-full object-cover"/>{teaching.author.name}</Link>
              <span className="flex items-center gap-1.5"><CalendarDays size={14}/><time dateTime={teaching.publishedAt}>{formatDate(teaching.publishedAt)}</time></span>
              <span className="flex items-center gap-1.5"><Clock3 size={14}/>{teachingDuration(teaching)}</span>
              <a href="#conversation" className="flex items-center gap-1.5"><MessageCircle size={14}/>{teachingComments.length} comments</a>
            </div>
          </div>
        </header>

        <div className="shell py-8 sm:py-12">
          {embedUrl && <div className="relative aspect-video overflow-hidden rounded-[1.2rem] bg-charcoal shadow-[0_30px_80px_rgba(0,0,0,.18)]"><iframe src={embedUrl} title={`${teaching.title} video`} className="absolute inset-0 size-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy"/></div>}
          {!embedUrl && teaching.contentType !== "audio" && <div className="relative aspect-[16/8] overflow-hidden rounded-[1.2rem]"><Image src={teaching.featuredImage} alt={teaching.imageAlt} fill sizes="(max-width:1180px) 100vw, 1180px" className="object-cover" priority/></div>}
          {teaching.audioUrl && <div className={embedUrl ? "mt-8" : ""}><AudioPlayer teaching={teaching}/></div>}
        </div>

        <div className="shell grid gap-12 pb-10 lg:grid-cols-[minmax(0,740px)_260px] lg:justify-center lg:gap-20">
          <div>
            {teaching.body && <div className="prose-wdm" dangerouslySetInnerHTML={{ __html: sanitizeRichText(teaching.body) }}/>} 
            {teaching.transcript && <details className="mt-12 rounded-[1.25rem] border border-line bg-card p-5"><summary className="cursor-pointer font-display text-2xl font-semibold">Read the transcript</summary><div className="mt-5 whitespace-pre-line text-sm leading-7 text-muted">{teaching.transcript}</div></details>}
          </div>
          <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
            <div><p className="eyebrow mb-3">Scripture</p><div className="grid gap-2">{teaching.scriptureReferences.map((reference) => <span key={reference} className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm"><BookMarked size={14} className="text-gold"/>{reference}</span>)}</div></div>
            {teaching.series && <div><p className="eyebrow mb-3">Part of a series</p><Link href={`/series/${teaching.series.slug}`} className="block rounded-xl border border-line bg-card p-4"><span className="text-xs text-muted">Lesson {teaching.seriesOrder}</span><b className="mt-1 block font-display text-xl">{teaching.series.title}</b></Link></div>}
            <div><p className="eyebrow mb-3">Topics</p><div className="flex flex-wrap gap-2">{teaching.topics.map((topic) => <Link key={topic.id} href={`/topics/${topic.slug}`} className="filter-chip">{topic.name}</Link>)}</div></div>
            <div><p className="eyebrow mb-3">Share</p><ShareButtons title={teaching.title} url={pageUrl}/></div>
          </aside>
        </div>

        <div className="shell pb-12"><DonationInvitation/></div>

        <section className="border-y border-line bg-card"><div className="shell grid items-center gap-7 py-10 sm:grid-cols-[100px_1fr_auto]"><Image src={teaching.author.image} alt={`Portrait of ${teaching.author.name}`} width={100} height={100} className="size-24 rounded-full object-cover"/><div><p className="eyebrow">About the author</p><h2 className="mt-2 font-display text-3xl font-semibold">{teaching.author.name}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{teaching.author.bio}</p></div><Link href={`/authors/${teaching.author.slug}`} className="btn-secondary">View profile</Link></div></section>

        <div className="mx-auto w-[min(100%-2rem,740px)]"><Comments teachingId={teaching.id} initialComments={teachingComments} enabled={teaching.commentsEnabled}/></div>

        <section className="border-t border-line bg-card"><div className="shell section-block"><p className="eyebrow mb-3">Continue growing</p><h2 className="font-display text-4xl font-semibold sm:text-5xl">Related teachings</h2><div className="mt-8 grid gap-x-7 gap-y-12 md:grid-cols-3">{related.map((item) => <TeachingCard key={item.id} teaching={item}/>)}</div></div></section>
      </article>
    </>
  );
}
