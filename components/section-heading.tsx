import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, description, href, linkLabel = "View all" }: { eyebrow?: string; title: string; description?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="font-display text-4xl font-semibold leading-none sm:text-5xl">{title}</h2>
        {description && <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{description}</p>}
      </div>
      {href && <Link href={href} className="inline-flex shrink-0 items-center gap-2 text-sm font-bold hover:text-gold">{linkLabel}<ArrowRight size={16}/></Link>}
    </div>
  );
}
