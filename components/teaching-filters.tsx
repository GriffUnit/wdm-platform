import Link from "next/link";
import { Filter, Search } from "lucide-react";
import type { Series, Topic } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  query?: string;
  activeType?: string;
  activeTopic?: string;
  activeSeries?: string;
  sort?: string;
  topics: Topic[];
  series: Series[];
  basePath?: string;
  lockType?: boolean;
}

export function TeachingFilters({ query, activeType = "everything", activeTopic, activeSeries, sort = "newest", topics, series, basePath = "/teachings", lockType = false }: Props) {
  const typeItems = [["everything","Everything"],["article","Articles"],["video","Videos"],["audio","Audio"]];
  return (
    <div className="rounded-[1.25rem] border border-line bg-card p-4 sm:p-5">
      {!lockType && <div className="filter-bar mb-4" aria-label="Teaching type">{typeItems.map(([value,label]) => <Link key={value} href={`${basePath}?type=${value}`} className={cn("filter-chip", activeType === value && "filter-chip--active")}>{label}</Link>)}</div>}
      <form action={basePath} className="grid gap-3 lg:grid-cols-[minmax(220px,1.4fr)_repeat(3,minmax(140px,.7fr))_auto]">
        {lockType ? null : <input type="hidden" name="type" value={activeType}/>} 
        <label className="relative"><span className="sr-only">Search teachings</span><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16}/><input className="form-control pl-9" name="q" defaultValue={query} placeholder="Search the library…"/></label>
        <label><span className="sr-only">Topic</span><select className="form-control" name="topic" defaultValue={activeTopic ?? ""}><option value="">All topics</option>{topics.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
        <label><span className="sr-only">Series</span><select className="form-control" name="series" defaultValue={activeSeries ?? ""}><option value="">All series</option>{series.map((item) => <option key={item.id} value={item.slug}>{item.title}</option>)}</select></label>
        <label><span className="sr-only">Sort order</span><select className="form-control" name="sort" defaultValue={sort}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
        <button className="btn-primary" type="submit"><Filter size={15}/>Apply</button>
      </form>
    </div>
  );
}
