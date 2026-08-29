import { describe, expect, it } from "vitest";
import { filterTeachings, getRelatedTeachings } from "@/lib/catalog";
import { teachings } from "@/lib/demo-data";

describe("teaching catalogue", () => {
  it("filters the unified collection by media type", () => {
    const videos = filterTeachings(teachings, { type: "video" });
    expect(videos.length).toBeGreaterThan(0);
    expect(videos.every((item) => item.contentType === "video")).toBe(true);
  });

  it("searches title, body, author, topic, and Scripture metadata", () => {
    expect(filterTeachings(teachings, { query: "Luke 9:23" }).map((item) => item.slug)).toContain("the-call-to-follow-christ");
    expect(filterTeachings(teachings, { query: "Miriam Adeyemi" }).length).toBeGreaterThan(0);
  });

  it("supports topic and series filters together", () => {
    const items = filterTeachings(teachings, { topic: "discipleship", series: "foundations-of-discipleship" });
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.series?.slug === "foundations-of-discipleship")).toBe(true);
  });

  it("orders related teachings by shared series and topics", () => {
    const current = teachings.find((item) => item.slug === "the-call-to-follow-christ")!;
    const related = getRelatedTeachings(current, teachings, 3);
    expect(related).toHaveLength(3);
    expect(related[0]?.id).not.toBe(current.id);
    expect(related.some((item) => item.series?.id === current.series?.id)).toBe(true);
  });
});
