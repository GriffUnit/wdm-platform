import Link from "next/link";
import { SearchX } from "lucide-react";

export function EmptyState({ title = "Nothing found", description = "Try a broader search or clear one of your filters.", href = "/teachings" }: { title?: string; description?: string; href?: string }) {
  return <div className="col-span-full rounded-[1.5rem] border border-dashed border-line px-6 py-16 text-center"><SearchX className="mx-auto text-gold" size={32}/><h2 className="mt-4 font-display text-3xl font-semibold">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{description}</p><Link href={href} className="btn-secondary mt-6">Reset view</Link></div>;
}
