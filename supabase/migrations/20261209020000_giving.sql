create table public.wdm_gifts(
 ref uuid primary key, pesewas bigint not null check(pesewas between 100 and 100000000),
 method text not null check(method in ('momo','bank')),
 created_at timestamptz not null default now(), verified_at timestamptz,
 provider_id text unique
);
alter table public.wdm_gifts enable row level security;
revoke all on public.wdm_gifts from public, anon, authenticated;
grant select,insert,update on public.wdm_gifts to service_role;
