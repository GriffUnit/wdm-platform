import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Topic } from "@/lib/types";

export function TopicCard({ item, count }: { item: Topic; count?: number }) {
  return (
    <Link href={`/topics/${item.slug}`} className="topic-card group">
      <span className="size-2.5 rounded-full bg-blue" />
      <span className="font-display text-2xl font-semibold">{item.name}</span>
      {count !== undefined && <span className="ml-auto text-xs text-muted">{count} teaching{count === 1 ? "" : "s"}</span>}
      <ArrowUpRight className="ml-auto transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" size={17}/>
    </Link>
  );
}
