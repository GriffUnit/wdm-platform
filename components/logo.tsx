import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-3", className)} aria-label="WDM home">
      <span className="logo-mark grid size-10 shrink-0 place-items-center rounded-full bg-olive font-display text-xl font-semibold text-ivory transition-transform group-hover:-rotate-3">
        W
      </span>
      {!compact && (
        <span>
          <b className="block text-sm tracking-[.2em]">WDM</b>
          <small className="hidden text-[9px] font-semibold uppercase tracking-[.14em] text-muted sm:block">Word Discipleship Movement</small>
        </span>
      )}
    </Link>
  );
}
