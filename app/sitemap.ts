import type { MetadataRoute } from "next";
import { getAuthors, getEvents, getSeries, getTeachings, getTopics } from "@/lib/data";
import { absoluteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [teachings, allSeries, topics, authors, events] = await Promise.all([
    getTeachings(),
    getSeries(),
    getTopics(),
    getAuthors(),
    getEvents(),
  ]);
  const staticRoutes = ["", "/teachings", "/read", "/watch", "/listen", "/series", "/topics", "/authors", "/events", "/resources", "/about", "/contact", "/donate"];
  return [
    ...staticRoutes.map((path, index) => ({
      url: absoluteUrl(path),
      lastModified: new Date(),
      changeFrequency: (index === 0 ? "daily" : "weekly") as "daily" | "weekly",
      priority: index === 0 ? 1 : 0.8,
    })),
    ...teachings.map((item) => ({ url: absoluteUrl(`/teachings/${item.slug}`), lastModified: new Date(item.updatedAt), changeFrequency: "monthly" as const, priority: 0.75 })),
    ...allSeries.map((item) => ({ url: absoluteUrl(`/series/${item.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...topics.map((item) => ({ url: absoluteUrl(`/topics/${item.slug}`), changeFrequency: "weekly" as const, priority: 0.65 })),
    ...authors.map((item) => ({ url: absoluteUrl(`/authors/${item.slug}`), changeFrequency: "monthly" as const, priority: 0.55 })),
    ...events.map((item) => ({ url: absoluteUrl(`/events/${item.slug}`), lastModified: new Date(item.startsAt), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
