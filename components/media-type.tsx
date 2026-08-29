import { BookOpen, Headphones, Layers3, Play } from "lucide-react";
import type { ContentType } from "@/lib/types";
import { contentTypeLabel } from "@/lib/utils";

const icons = { article: BookOpen, video: Play, audio: Headphones, mixed: Layers3 };

export function MediaType({ type, showLabel = true }: { type: ContentType; showLabel?: boolean }) {
  const Icon = icons[type];
  return <span className="media-type"><Icon size={12} fill={type === "video" ? "currentColor" : "none"}/>{showLabel && contentTypeLabel(type)}</span>;
}
