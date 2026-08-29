import { describe, expect, it } from "vitest";
import { formatDuration, getYouTubeEmbedUrl, slugify } from "@/lib/utils";

describe("content utilities", () => {
  it("creates clean stable slugs", () => {
    expect(slugify("  A Life of Grâce & Prayer  ")).toBe("a-life-of-grace-prayer");
  });

  it("uses privacy-enhanced YouTube embeds", () => {
    expect(getYouTubeEmbedUrl("https://youtu.be/abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(getYouTubeEmbedUrl("not-a-url")).toBeNull();
  });

  it("formats long and short audio durations", () => {
    expect(formatDuration(1680)).toBe("28 min");
    expect(formatDuration(3720)).toBe("1 hr 2 min");
  });
});
