import "server-only";

import { cache } from "react";
import { authors as demoAuthors, comments as demoComments, events as demoEvents, series as demoSeries, teachings as demoTeachings, topics as demoTopics } from "@/lib/demo-data";
import { filterTeachings, getRelatedTeachings } from "@/lib/catalog";
import type { Author, Event, EventScheduleItem, PublicComment, SearchFilters, Series, Teaching, Topic } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface AuthorRow {
  id: string;
  name: string;
  slug: string;
  role_title: string | null;
  bio: string;
  profile_image_url: string | null;
  social_links: Author["socials"] | null;
}

interface TopicRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  accent: string | null;
}

interface SeriesRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string | null;
  featured: boolean;
  author: AuthorRow | null;
  teachings: { count: number }[] | null;
}

interface EventRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  featured_image_url: string | null;
  image_alt: string | null;
  starts_at: string;
  ends_at: string;
  timezone: string;
  venue: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  format: Event["format"];
  registration_open: boolean;
  registration_deadline: string | null;
  capacity: number | null;
  schedule: EventScheduleItem[] | null;
  contact_email: string | null;
  map_url: string | null;
  featured: boolean;
  event_speakers: { display_order: number; author: AuthorRow | null }[] | null;
}

interface CommentRow {
  id: string;
  teaching_id: string;
  parent_id: string | null;
  author_name: string;
  body: string;
  created_at: string;
  pinned: boolean;
  official_response: boolean;
}

function databaseFailure(collection: string, error: { message?: string }) {
  console.error(`[WDM] Could not load ${collection}:`, error.message ?? "Unknown database error");
  throw new Error(`The ${collection} collection is temporarily unavailable.`);
}

function mapAuthor(row: AuthorRow): Author {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    role: row.role_title ?? "WDM contributor",
    bio: row.bio,
    image: row.profile_image_url ?? "/og.png",
    socials: row.social_links ?? undefined,
  };
}

function mapTopic(row: TopicRow): Topic {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    accent: row.accent ?? undefined,
  };
}

// Public pages use the rich seed catalogue only while Supabase is intentionally
// unconfigured. A configured environment never masks database errors with demos.
export const getTeachings = cache(async (filters: SearchFilters = {}): Promise<Teaching[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return filterTeachings(demoTeachings, filters);

  let query = supabase
    .from("published_teachings")
    .select("payload")
    .order("published_at", { ascending: filters.sort === "oldest" });
  if (filters.type && filters.type !== "everything") query = query.eq("content_type", filters.type);
  if (filters.query) query = query.textSearch("search_document", filters.query, { type: "websearch" });
  const { data, error } = await query;
  if (error) databaseFailure("teachings", error);
  return filterTeachings((data ?? []).map((row) => row.payload as Teaching), filters);
});

export const getTeachingBySlug = cache(async (slug: string) => {
  const items = await getTeachings();
  return items.find((item) => item.slug === slug) ?? null;
});

export async function getRelated(teaching: Teaching, limit = 3) {
  return getRelatedTeachings(teaching, await getTeachings(), limit);
}

export const getAuthors = cache(async (): Promise<Author[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoAuthors;
  const { data, error } = await supabase
    .from("authors")
    .select("id,name,slug,role_title,bio,profile_image_url,social_links")
    .eq("active", true)
    .order("name");
  if (error) databaseFailure("authors", error);
  return ((data ?? []) as unknown as AuthorRow[]).map(mapAuthor);
});

export const getAuthorBySlug = cache(async (slug: string) => (await getAuthors()).find((item) => item.slug === slug) ?? null);

export const getTopics = cache(async (): Promise<Topic[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoTopics;
  const { data, error } = await supabase
    .from("topics")
    .select("id,name,slug,description,accent")
    .eq("active", true)
    .order("name");
  if (error) databaseFailure("topics", error);
  return ((data ?? []) as unknown as TopicRow[]).map(mapTopic);
});

export const getTopicBySlug = cache(async (slug: string) => (await getTopics()).find((item) => item.slug === slug) ?? null);

export const getSeries = cache(async (): Promise<Series[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoSeries;
  const { data, error } = await supabase
    .from("series")
    .select("id,title,slug,description,cover_image_url,featured,author:authors(id,name,slug,role_title,bio,profile_image_url,social_links),teachings(count)")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) databaseFailure("series", error);
  return ((data ?? []) as unknown as SeriesRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    image: row.cover_image_url ?? "/og.png",
    featured: row.featured,
    teachingCount: row.teachings?.[0]?.count ?? 0,
    author: row.author ? mapAuthor(row.author) : undefined,
  }));
});

export const getSeriesBySlug = cache(async (slug: string) => (await getSeries()).find((item) => item.slug === slug) ?? null);

export const getEvents = cache(async (): Promise<Event[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoEvents;
  const { data, error } = await supabase
    .from("events")
    .select("id,title,slug,excerpt,description,featured_image_url,image_alt,starts_at,ends_at,timezone,venue,address,city,country,format,registration_open,registration_deadline,capacity,schedule,contact_email,map_url,featured,event_speakers(display_order,author:authors(id,name,slug,role_title,bio,profile_image_url,social_links))")
    .eq("status", "published")
    .order("starts_at");
  if (error) databaseFailure("events", error);
  const eventRows = (data ?? []) as unknown as EventRow[];
  const admin = createSupabaseAdminClient();
  let registrationCounts: Map<string, number> | null = null;
  if (admin && eventRows.length) {
    const { data: registrations, error: registrationError } = await admin
      .from("event_registrations")
      .select("event_id,number_attending,status")
      .in("event_id", eventRows.map((row) => row.id))
      .in("status", ["registered", "confirmed", "attended"]);
    if (!registrationError) {
      registrationCounts = new Map<string, number>();
      for (const registration of registrations ?? []) {
        registrationCounts.set(registration.event_id, (registrationCounts.get(registration.event_id) ?? 0) + registration.number_attending);
      }
    }
  }
  return eventRows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    description: row.description,
    image: row.featured_image_url ?? "/og.png",
    imageAlt: row.image_alt ?? row.title,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    timezone: row.timezone,
    venue: row.venue ?? (row.format === "online" ? "Online" : "Venue to be announced"),
    address: row.address ?? undefined,
    city: row.city ?? "",
    country: row.country ?? "",
    format: row.format,
    registrationOpen: row.registration_open,
    registrationDeadline: row.registration_deadline ?? undefined,
    capacity: registrationCounts ? (row.capacity ?? undefined) : undefined,
    registeredCount: registrationCounts?.get(row.id) ?? (registrationCounts ? 0 : undefined),
    schedule: row.schedule ?? [],
    contactEmail: row.contact_email ?? "hello@wdm.org",
    mapUrl: row.map_url ?? undefined,
    featured: row.featured,
    speakers: (row.event_speakers ?? [])
      .sort((a, b) => a.display_order - b.display_order)
      .flatMap((speaker) => (speaker.author ? [mapAuthor(speaker.author)] : [])),
  }));
});

export const getEventBySlug = cache(async (slug: string) => (await getEvents()).find((item) => item.slug === slug) ?? null);

export const getCommentsForTeaching = cache(async (teachingId: string): Promise<PublicComment[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoComments.filter((item) => item.teachingId === teachingId);
  const { data, error } = await supabase
    .from("comments")
    .select("id,teaching_id,parent_id,author_name,body,created_at,pinned,official_response")
    .eq("teaching_id", teachingId)
    .eq("moderation_status", "approved")
    .is("deleted_at", null)
    .order("pinned", { ascending: false })
    .order("created_at");
  if (error) databaseFailure("comments", error);

  const rows = (data ?? []) as unknown as CommentRow[];
  const mapped = new Map<string, PublicComment>();
  for (const row of rows) {
    const initials = row.author_name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    mapped.set(row.id, {
      id: row.id,
      teachingId: row.teaching_id,
      parentId: row.parent_id ?? undefined,
      authorName: row.author_name,
      authorInitials: initials || "WM",
      body: row.body,
      createdAt: row.created_at,
      pinned: row.pinned,
      official: row.official_response,
      replies: [],
    });
  }
  const roots: PublicComment[] = [];
  for (const comment of mapped.values()) {
    const parent = comment.parentId ? mapped.get(comment.parentId) : undefined;
    if (parent) parent.replies?.push(comment);
    else roots.push(comment);
  }
  return roots;
});

export async function globalSearch(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return { teachings: [], series: [], topics: [], authors: [] };
  const includes = (...values: (string | undefined)[]) => values.filter(Boolean).join(" ").toLowerCase().includes(normalized);
  const [teachingResults, allSeries, allTopics, allAuthors] = await Promise.all([
    getTeachings({ query }),
    getSeries(),
    getTopics(),
    getAuthors(),
  ]);
  return {
    teachings: teachingResults,
    series: allSeries.filter((item) => includes(item.title, item.description)),
    topics: allTopics.filter((item) => includes(item.name, item.description)),
    authors: allAuthors.filter((item) => includes(item.name, item.role, item.bio)),
  };
}
