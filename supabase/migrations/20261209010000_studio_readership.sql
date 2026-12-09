create table public.studio_visits (
 id uuid primary key,
 visitor uuid not null,
 path text not null,
 country text not null,
 city text not null,
 seconds integer not null default 0 check (seconds between 0 and 14400),
 created_at timestamptz not null default now()
);
alter table public.studio_visits enable row level security;
revoke all on public.studio_visits from public, anon, authenticated;
grant select, insert, update on public.studio_visits to service_role;
create index studio_visits_date on public.studio_visits(created_at);
create function public.studio_readership() returns jsonb language sql stable security invoker set search_path=public as $$
with recent as (select * from studio_visits where created_at >= now()-interval '30 days'),
opens as (select path,count(*) as opens,round(avg(seconds)) as average from recent where path like '/teachings/%' group by path),
places as (select country,city,count(*) as views from recent group by country,city)
select jsonb_build_object('views',(select count(*) from recent),'visitors',(select count(distinct (visitor,(created_at at time zone 'UTC')::date)) from recent),'average',(select coalesce(round(avg(seconds)),0) from recent where path like '/teachings/%'),
'reads',coalesce((select jsonb_agg(jsonb_build_object('path',o.path,'title',coalesce(t.title,o.path),'opens',o.opens,'average',o.average) order by o.opens desc,o.path) from opens o left join teachings t on o.path='/teachings/'||t.slug),'[]'::jsonb),
'locations',coalesce((select jsonb_agg(to_jsonb(p) order by p.views desc,p.country,p.city) from places p),'[]'::jsonb));
$$;
revoke all on function public.studio_readership() from public,anon,authenticated;
grant execute on function public.studio_readership() to service_role;
