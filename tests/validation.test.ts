import { describe, expect, it } from "vitest";
import { commentSchema, registrationSchema, teachingSchema } from "@/lib/validation";

const authorId = "a1000000-0000-4000-8000-000000000001";
const eventId = "e5000000-0000-4000-8000-000000000001";

describe("public input validation", () => {
  it("normalizes a valid event registration", () => {
    const parsed = registrationSchema.parse({
      eventId,
      fullName: "  Ada Mensah  ",
      email: "ADA@example.org",
      city: "Accra",
      country: "Ghana",
      numberAttending: "2",
      consent: true,
    });
    expect(parsed.fullName).toBe("Ada Mensah");
    expect(parsed.numberAttending).toBe(2);
  });

  it("rejects registrations without explicit consent", () => {
    const parsed = registrationSchema.safeParse({ eventId, fullName: "Ada Mensah", email: "ada@example.org", city: "Accra", country: "Ghana", numberAttending: 1 });
    expect(parsed.success).toBe(false);
  });

  it("rejects spam honeypots and oversized comments", () => {
    expect(commentSchema.safeParse({ teachingId: authorId, body: "A thoughtful response", website: "spam.test" }).success).toBe(false);
    expect(commentSchema.safeParse({ teachingId: authorId, body: "x".repeat(2001) }).success).toBe(false);
  });
});

describe("unified teaching validation", () => {
  const base = {
    title: "A Complete Teaching",
    slug: "a-complete-teaching",
    excerpt: "A sufficiently detailed editorial summary for this teaching.",
    authorId,
    topicIds: [],
    scriptureReferences: [],
    status: "draft" as const,
    featured: false,
    commentsEnabled: true,
  };

  it("requires audio media for audio teachings", () => {
    const parsed = teachingSchema.safeParse({ ...base, contentType: "audio", body: "" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((issue) => issue.path[0] === "audioUrl")).toBe(true);
  });

  it("requires a publication time for scheduled content", () => {
    const parsed = teachingSchema.safeParse({ ...base, contentType: "article", body: "<p>Teaching body</p>", status: "scheduled" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((issue) => issue.path[0] === "publishedAt")).toBe(true);
  });

  it("accepts a complete mixed-media teaching", () => {
    const parsed = teachingSchema.safeParse({ ...base, contentType: "mixed", body: "<p>Teaching body</p>", audioUrl: "https://media.example.org/teaching.mp3" });
    expect(parsed.success).toBe(true);
  });
});
