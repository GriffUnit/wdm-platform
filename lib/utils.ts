import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, isPast } from "date-fns";
import { twMerge } from "tailwind-merge";
import type { ContentType, Teaching } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string, pattern = "MMM d, yyyy") {
  return format(new Date(value), pattern);
}

export function formatRelativeDate(value: string) {
  return formatDistanceToNowStrict(new Date(value), { addSuffix: true });
}

export function formatDuration(totalSeconds?: number) {
  if (!totalSeconds) return "";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return hours ? `${hours} hr ${minutes} min` : `${minutes} min`;
}

export function teachingDuration(teaching: Teaching) {
  if (teaching.contentType === "article") return `${teaching.readingMinutes ?? 5} min read`;
  return `${teaching.mediaMinutes ?? Math.round((teaching.audioDuration ?? 0) / 60)} min`;
}

export function contentTypeLabel(type: ContentType) {
  return type === "mixed" ? "Teaching" : type.charAt(0).toUpperCase() + type.slice(1);
}

export function eventIsPast(endsAt: string) {
  return isPast(new Date(endsAt));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getYouTubeEmbedUrl(url?: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const id = parsed.hostname.includes("youtu.be")
      ? parsed.pathname.slice(1)
      : parsed.searchParams.get("v") ?? parsed.pathname.split("/").filter(Boolean).pop();
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function absoluteUrl(path = "/") {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}
