import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address").max(254);
const safeText = (min: number, max: number) => z.string().trim().min(min).max(max);

export const newsletterSchema = z.object({
  email,
  firstName: z.string().trim().max(80).optional().default(""),
  company: z.string().max(0).optional(),
});

export const contactSchema = z.object({
  name: safeText(2, 120),
  email,
  phone: z.string().trim().max(40).optional().default(""),
  subject: safeText(3, 160),
  message: safeText(20, 5000),
  company: z.string().max(0).optional(),
});

export const registrationSchema = z.object({
  eventId: z.string().uuid(),
  fullName: safeText(2, 120),
  email,
  phone: z.string().trim().max(40).optional().default(""),
  organization: z.string().trim().max(160).optional().default(""),
  city: safeText(2, 100),
  country: safeText(2, 100),
  numberAttending: z.coerce.number().int().min(1).max(10),
  notes: z.string().trim().max(1500).optional().default(""),
  consent: z.boolean().refine((value) => value, { message: "Consent is required to register" }),
  company: z.string().max(0).optional(),
});

export const commentSchema = z.object({
  teachingId: z.string().uuid(),
  parentId: z.string().uuid().nullable().optional(),
  body: safeText(3, 2000),
  website: z.string().max(0).optional(),
});

export const profileSchema = z.object({
  displayName: safeText(2, 100),
  avatarUrl: z.union([z.literal(""), z.string().url()]).optional(),
});

export const teachingSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: safeText(3, 180),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug").max(180),
    subtitle: z.string().trim().max(220).optional().default(""),
    excerpt: safeText(20, 500),
    contentType: z.enum(["article", "video", "audio", "mixed"]),
    body: z.string().max(250000).optional().default(""),
    featuredImage: z.union([z.literal(""), z.string().url()]).optional().default(""),
    imageAlt: z.string().trim().max(180).optional().default(""),
    videoUrl: z.union([z.literal(""), z.string().url()]).optional().default(""),
    audioUrl: z.union([z.literal(""), z.string().url()]).optional().default(""),
    transcript: z.string().max(250000).optional().default(""),
    authorId: z.string().uuid(),
    seriesId: z.union([z.literal(""), z.string().uuid()]).optional().default(""),
    seriesOrder: z.coerce.number().int().min(1).max(999).optional(),
    topicIds: z.array(z.string().uuid()).max(20).default([]),
    scriptureReferences: z.array(z.string().trim().min(2).max(100)).max(30).default([]),
    status: z.enum(["draft", "scheduled", "published", "archived"]),
    publishedAt: z.string().datetime({ offset: true }).optional(),
    featured: z.boolean().default(false),
    commentsEnabled: z.boolean().default(true),
    seoTitle: z.string().trim().max(70).optional().default(""),
    seoDescription: z.string().trim().max(180).optional().default(""),
  })
  .superRefine((value, context) => {
    if ((value.contentType === "video" || value.contentType === "mixed") && !value.videoUrl && !value.body) {
      context.addIssue({ code: "custom", path: ["videoUrl"], message: "Add a video URL or article body" });
    }
    if (value.contentType === "audio" && !value.audioUrl) {
      context.addIssue({ code: "custom", path: ["audioUrl"], message: "Add an audio URL" });
    }
    if (value.status === "scheduled" && !value.publishedAt) {
      context.addIssue({ code: "custom", path: ["publishedAt"], message: "Choose a publication time" });
    }
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type TeachingInput = z.infer<typeof teachingSchema>;
