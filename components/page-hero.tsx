import { cn } from "@/lib/utils";

export function PageHero({ eyebrow, title, description, children, compact = false }: { eyebrow?: string; title: React.ReactNode; description?: string; children?: React.ReactNode; compact?: boolean }) {
  return (
    <section className={cn("page-hero relative overflow-hidden border-b border-line bg-blue-pale", compact ? "py-12 sm:py-16" : "py-16 sm:py-24")}>
      <div className="pointer-events-none absolute -right-20 -top-44 size-[28rem] rounded-full border border-gold/10"/>
      <div className="shell">
        {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
        <h1 className={cn("relative max-w-5xl font-display font-semibold leading-[.95] tracking-[-.03em]", compact ? "text-5xl sm:text-6xl" : "text-6xl sm:text-7xl lg:text-8xl")}>{title}</h1>
        {description && <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
