import type { SearchFilters, Teaching } from "@/lib/types";

export function filterTeachings(items: Teaching[], filters: SearchFilters = {}) {
  const query = filters.query?.trim().toLowerCase();
  const result = items.filter((item) => {
    const matchesType = !filters.type || filters.type === "everything" || item.contentType === filters.type;
    const matchesTopic = !filters.topic || item.topics.some((topic) => topic.slug === filters.topic);
    const matchesSeries = !filters.series || item.series?.slug === filters.series;
    const searchable = [
      item.title,
      item.subtitle,
      item.excerpt,
      item.body.replace(/<[^>]+>/g, " "),
      item.author.name,
      item.series?.title,
      ...item.topics.map((topic) => topic.name),
      ...item.scriptureReferences,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return matchesType && matchesTopic && matchesSeries && (!query || searchable.includes(query));
  });

  return result.sort((a, b) => {
    const comparison = new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    return filters.sort === "oldest" ? -comparison : comparison;
  });
}

export function getRelatedTeachings(current: Teaching, items: Teaching[], limit = 3) {
  const topicIds = new Set(current.topics.map((topic) => topic.id));
  return items
    .filter((item) => item.id !== current.id)
    .map((item) => ({
      item,
      score:
        item.topics.filter((topic) => topicIds.has(topic.id)).length * 2 +
        (item.series?.id && item.series.id === current.series?.id ? 3 : 0) +
        (item.contentType === current.contentType ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}
