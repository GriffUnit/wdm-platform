import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-7 overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1.5 text-xs font-semibold text-muted">
        {items.map((item, index) => <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">{index > 0 && <ChevronRight aria-hidden size={13}/>} {item.href ? <Link href={item.href} className="hover:text-gold">{item.label}</Link> : <span aria-current="page" className="max-w-60 truncate text-foreground">{item.label}</span>}</li>)}
      </ol>
    </nav>
  );
}
