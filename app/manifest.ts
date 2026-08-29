import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WDM — Word Discipleship Movement",
    short_name: "WDM",
    description: "Biblical teaching, conversations, and resources for a life rooted in Christ.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f9fd",
    theme_color: "#082f63",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
