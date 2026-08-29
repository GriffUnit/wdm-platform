export type ContentType = "article" | "video" | "audio" | "mixed";
export type ContentStatus = "draft" | "scheduled" | "published" | "archived";
export type UserRole = "admin" | "editor" | "author" | "member";

export interface Author {
  id: string;
  name: string;
  slug: string;
  role: string;
  bio: string;
  image: string;
  socials?: { instagram?: string; x?: string; website?: string };
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  accent?: string;
}

export interface Series {
  id: string;
  title: string;
  slug: string;
  description: string;
  image: string;
  featured: boolean;
  teachingCount: number;
  author?: Author;
}

export interface Teaching {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  excerpt: string;
  body: string;
  contentType: ContentType;
  featuredImage: string;
  imageAlt: string;
  videoUrl?: string;
  videoProvider?: "youtube" | "vimeo" | "other";
  audioUrl?: string;
  audioDuration?: number;
  audioDownloadEnabled?: boolean;
  transcript?: string;
  author: Author;
  status: ContentStatus;
  featured: boolean;
  commentsEnabled: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  readingMinutes?: number;
  mediaMinutes?: number;
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: string;
  scriptureReferences: string[];
  series?: Series;
  seriesOrder?: number;
  topics: Topic[];
  tags?: string[];
}

export interface EventScheduleItem {
  time: string;
  title: string;
  description?: string;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  image: string;
  imageAlt: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  venue: string;
  address?: string;
  city: string;
  country: string;
  format: "online" | "hybrid" | "in-person";
  registrationOpen: boolean;
  registrationDeadline?: string;
  capacity?: number;
  registeredCount?: number;
  speakers: Author[];
  schedule: EventScheduleItem[];
  contactEmail: string;
  mapUrl?: string;
  featured: boolean;
}

export interface PublicComment {
  id: string;
  teachingId: string;
  parentId?: string;
  authorName: string;
  authorInitials: string;
  body: string;
  createdAt: string;
  pinned?: boolean;
  official?: boolean;
  replies?: PublicComment[];
}

export interface SearchFilters {
  query?: string;
  type?: ContentType | "everything";
  topic?: string;
  series?: string;
  sort?: "newest" | "oldest";
}
