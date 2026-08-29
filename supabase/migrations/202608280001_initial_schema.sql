-- WDM Version 1: unified publishing, community, events, and administration.
create extension if not exists pgcrypto;

create type public.user_role as enum ('admin','editor','author','member');
create type public.content_type as enum ('article','video','audio','mixed');
create type public.content_status as enum ('draft','scheduled','published','archived');
create type public.comment_status as enum ('pending','approved','rejected','spam');
create type public.event_format as enum ('online','hybrid','in-person');
create type public.registration_status as enum ('registered','confirmed','cancelled','attended');
create type public.subscriber_status as enum ('active','unsubscribed');
create type public.contact_status as enum ('new','in_progress','resolved','spam');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  role public.user_role not null default 'member',
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.authors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  profile_image_url text,
  role_title text,
  bio text not null default '',
  social_links jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  cover_image_url text,
  image_alt text,
  author_id uuid references public.authors(id) on delete set null,
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null default '',
  accent text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teachings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  subtitle text,
  excerpt text not null,
  body_html text not null default '',
  content_type public.content_type not null,
  featured_image_url text,
  image_alt text,
  video_url text,
  video_provider text,
  audio_url text,
  audio_duration_seconds integer check (audio_duration_seconds is null or audio_duration_seconds >= 0),
  audio_download_enabled boolean not null default false,
  transcript text,
  author_id uuid not null references public.authors(id) on delete restrict,
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  comments_enabled boolean not null default true,
  published_at timestamptz,
  read_minutes integer check (read_minutes is null or read_minutes > 0),
  media_minutes integer check (media_minutes is null or media_minutes > 0),
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 180),
  social_image_url text,
  series_id uuid references public.series(id) on delete set null,
  series_order integer check (series_order is null or series_order > 0),
  tags text[] not null default '{}',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_document tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(subtitle,'') || ' ' || coalesce(excerpt,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(body_html,'') || ' ' || coalesce(transcript,'')), 'C')
  ) stored,
  constraint teaching_media_check check (
    (content_type = 'article') or
    (content_type = 'video' and video_url is not null) or
    (content_type = 'audio' and audio_url is not null) or
    (content_type = 'mixed' and (video_url is not null or audio_url is not null or body_html <> ''))
  )
);

create table public.teaching_topics (
  teaching_id uuid not null references public.teachings(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  primary key (teaching_id, topic_id)
);

create table public.scripture_references (
  id uuid primary key default gen_random_uuid(),
  teaching_id uuid not null references public.teachings(id) on delete cascade,
  reference_text text not null check (char_length(reference_text) between 2 and 100),
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  teaching_id uuid not null references public.teachings(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  author_name text not null default 'WDM member',
  body text not null check (char_length(body) between 3 and 2000),
  moderation_status public.comment_status not null default 'pending',
  pinned boolean not null default false,
  official_response boolean not null default false,
  moderated_by uuid references auth.users(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint no_self_reply check (parent_id is null or parent_id <> id)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text not null,
  description text not null,
  featured_image_url text,
  image_alt text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text not null default 'UTC',
  venue text,
  address text,
  city text,
  country text,
  format public.event_format not null,
  registration_open boolean not null default false,
  registration_deadline timestamptz,
  capacity integer check (capacity is null or capacity > 0),
  schedule jsonb not null default '[]'::jsonb,
  contact_email text,
  map_url text,
  featured boolean not null default false,
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_event_dates check (ends_at > starts_at)
);

create table public.event_speakers (
  event_id uuid not null references public.events(id) on delete cascade,
  author_id uuid not null references public.authors(id) on delete cascade,
  display_order integer not null default 1,
  primary key (event_id, author_id)
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  reference text not null unique,
  full_name text not null,
  email text not null,
  phone text,
  organization text,
  city text not null,
  country text not null,
  number_attending integer not null default 1 check (number_attending between 1 and 10),
  notes text,
  consent boolean not null check (consent = true),
  status public.registration_status not null default 'registered',
  checked_in_at timestamptz,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, email)
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  first_name text,
  status public.subscriber_status not null default 'active',
  source text not null default 'website',
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status public.contact_status not null default 'new',
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_library (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_bucket text not null,
  storage_path text not null,
  url text not null,
  media_type text not null check (media_type in ('image','audio')),
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  alt_text text,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (storage_bucket, storage_path)
);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index teachings_status_published_idx on public.teachings(status, published_at desc);
create index teachings_type_published_idx on public.teachings(content_type, published_at desc);
create index teachings_series_order_idx on public.teachings(series_id, series_order);
create index teachings_search_idx on public.teachings using gin(search_document);
create index teaching_topics_topic_idx on public.teaching_topics(topic_id, teaching_id);
create index comments_teaching_status_idx on public.comments(teaching_id, moderation_status, created_at);
create index comments_user_idx on public.comments(user_id, created_at desc);
create index events_status_starts_idx on public.events(status, starts_at);
create index registrations_event_status_idx on public.event_registrations(event_id, status);
create index registrations_email_idx on public.event_registrations(lower(email));
create index contacts_status_idx on public.contact_submissions(status, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger authors_updated before update on public.authors for each row execute function public.set_updated_at();
create trigger series_updated before update on public.series for each row execute function public.set_updated_at();
create trigger topics_updated before update on public.topics for each row execute function public.set_updated_at();
create trigger teachings_updated before update on public.teachings for each row execute function public.set_updated_at();
create trigger comments_updated before update on public.comments for each row execute function public.set_updated_at();
create trigger events_updated before update on public.events for each row execute function public.set_updated_at();
create trigger registrations_updated before update on public.event_registrations for each row execute function public.set_updated_at();
create trigger contacts_updated before update on public.contact_submissions for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'avatar_url')
  on conflict(id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.has_any_role(allowed public.user_role[]) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = any(allowed));
$$;

create or replace function public.protect_profile_role() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.role is distinct from old.role
    and coalesce(auth.jwt()->>'role','') <> 'service_role'
    and not public.has_any_role(array['admin']::public.user_role[]) then
    raise exception 'Only administrators may change roles';
  end if;
  return new;
end;
$$;
create trigger profile_role_guard before update on public.profiles for each row execute function public.protect_profile_role();

create or replace function public.protect_comment_moderation() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() = old.user_id and not public.has_any_role(array['admin','editor']::public.user_role[]) then
    new.moderation_status = old.moderation_status;
    new.pinned = old.pinned;
    new.official_response = old.official_response;
    new.moderated_by = old.moderated_by;
    new.moderated_at = old.moderated_at;
  end if;
  return new;
end;
$$;
create trigger comment_moderation_guard before update on public.comments for each row execute function public.protect_comment_moderation();

create or replace function public.validate_comment_thread() returns trigger
language plpgsql set search_path = public, pg_temp as $$
declare
  parent_teaching uuid;
  parent_parent uuid;
  grandparent_parent uuid;
begin
  if new.parent_id is null then return new; end if;
  select teaching_id, parent_id into parent_teaching, parent_parent from public.comments where id = new.parent_id;
  if not found then raise exception using errcode = '23503', message = 'Parent comment does not exist'; end if;
  if parent_teaching <> new.teaching_id then raise exception using errcode = '23514', message = 'Replies must belong to the same teaching'; end if;
  if parent_parent is not null then
    select parent_id into grandparent_parent from public.comments where id = parent_parent;
    if grandparent_parent is not null then
      raise exception using errcode = '23514', message = 'Comment threads are limited to three levels';
    end if;
  end if;
  return new;
end;
$$;
create trigger comment_thread_guard before insert or update of parent_id, teaching_id on public.comments for each row execute function public.validate_comment_thread();

create or replace function public.register_for_event(
  p_event_id uuid,
  p_reference text,
  p_full_name text,
  p_email text,
  p_phone text,
  p_organization text,
  p_city text,
  p_country text,
  p_number_attending integer,
  p_notes text,
  p_consent boolean
) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  selected_event public.events%rowtype;
  occupied integer;
begin
  select * into selected_event from public.events where id = p_event_id for update;
  if not found or selected_event.status <> 'published' then
    raise exception using errcode = 'P0002', message = 'Event not found';
  end if;
  if not selected_event.registration_open or (selected_event.registration_deadline is not null and selected_event.registration_deadline < now()) then
    raise exception using errcode = 'P0001', message = 'Registration is closed';
  end if;
  if p_number_attending not between 1 and 10 or p_consent is not true then
    raise exception using errcode = '22023', message = 'Invalid registration';
  end if;
  if selected_event.capacity is not null then
    select coalesce(sum(number_attending), 0)::integer into occupied
    from public.event_registrations
    where event_id = p_event_id and status in ('registered','confirmed','attended');
    if occupied + p_number_attending > selected_event.capacity then
      raise exception using errcode = 'P0001', message = 'Event capacity exceeded';
    end if;
  end if;
  insert into public.event_registrations(
    event_id, reference, full_name, email, phone, organization, city, country,
    number_attending, notes, consent, status
  ) values (
    p_event_id, p_reference, p_full_name, lower(p_email), nullif(p_phone,''), nullif(p_organization,''),
    p_city, p_country, p_number_attending, nullif(p_notes,''), p_consent, 'registered'
  );
  return p_reference;
end;
$$;
revoke all on function public.register_for_event(uuid,text,text,text,text,text,text,text,integer,text,boolean) from public;
grant execute on function public.register_for_event(uuid,text,text,text,text,text,text,text,integer,text,boolean) to service_role;

alter table public.profiles enable row level security;
alter table public.authors enable row level security;
alter table public.series enable row level security;
alter table public.topics enable row level security;
alter table public.teachings enable row level security;
alter table public.teaching_topics enable row level security;
alter table public.scripture_references enable row level security;
alter table public.comments enable row level security;
alter table public.events enable row level security;
alter table public.event_speakers enable row level security;
alter table public.event_registrations enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.media_library enable row level security;
alter table public.site_settings enable row level security;

create policy "profiles read own or staff" on public.profiles for select to authenticated using (id = auth.uid() or public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "admins manage profiles" on public.profiles for all to authenticated using (public.has_any_role(array['admin']::public.user_role[])) with check (public.has_any_role(array['admin']::public.user_role[]));

create policy "public read authors" on public.authors for select using (active = true);
create policy "staff manage authors" on public.authors for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "authors read own author" on public.authors for select to authenticated using (user_id = auth.uid());

create policy "public read published series" on public.series for select using (status = 'published');
create policy "staff manage series" on public.series for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "public read topics" on public.topics for select using (active = true);
create policy "staff manage topics" on public.topics for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));

create policy "public read published teachings" on public.teachings for select using (status = 'published' and published_at <= now());
create policy "staff manage teachings" on public.teachings for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "authors read own teachings" on public.teachings for select to authenticated using (exists(select 1 from public.authors a where a.id = teachings.author_id and a.user_id = auth.uid()));
create policy "authors create own drafts" on public.teachings for insert to authenticated with check (status = 'draft' and exists(select 1 from public.authors a where a.id = author_id and a.user_id = auth.uid()));
create policy "authors update own drafts" on public.teachings for update to authenticated using (exists(select 1 from public.authors a where a.id = teachings.author_id and a.user_id = auth.uid())) with check (status = 'draft' and exists(select 1 from public.authors a where a.id = author_id and a.user_id = auth.uid()));

create policy "public read teaching topics" on public.teaching_topics for select using (exists(select 1 from public.teachings t where t.id = teaching_id and t.status = 'published' and t.published_at <= now()));
create policy "staff manage teaching topics" on public.teaching_topics for all to authenticated using (public.has_any_role(array['admin','editor','author']::public.user_role[])) with check (public.has_any_role(array['admin','editor','author']::public.user_role[]));
create policy "public read scripture references" on public.scripture_references for select using (exists(select 1 from public.teachings t where t.id = teaching_id and t.status = 'published' and t.published_at <= now()));
create policy "staff manage scripture references" on public.scripture_references for all to authenticated using (public.has_any_role(array['admin','editor','author']::public.user_role[])) with check (public.has_any_role(array['admin','editor','author']::public.user_role[]));

create policy "public read approved comments" on public.comments for select using (deleted_at is null and (moderation_status = 'approved' or user_id = auth.uid()));
create policy "members create comments" on public.comments for insert to authenticated with check (user_id = auth.uid() and moderation_status = 'pending');
create policy "members edit recent own comments" on public.comments for update to authenticated using (user_id = auth.uid() and created_at > now() - interval '15 minutes') with check (user_id = auth.uid());
create policy "members delete own comments" on public.comments for delete to authenticated using (user_id = auth.uid());
create policy "staff moderate comments" on public.comments for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));

create policy "public read published events" on public.events for select using (status = 'published');
create policy "staff manage events" on public.events for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "public read event speakers" on public.event_speakers for select using (exists(select 1 from public.events e where e.id = event_id and e.status = 'published'));
create policy "staff manage event speakers" on public.event_speakers for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));

create policy "staff manage registrations" on public.event_registrations for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "staff manage subscribers" on public.newsletter_subscribers for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "staff manage contacts" on public.contact_submissions for all to authenticated using (public.has_any_role(array['admin','editor']::public.user_role[])) with check (public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "public read media" on public.media_library for select using (true);
create policy "staff manage media" on public.media_library for all to authenticated using (public.has_any_role(array['admin','editor','author']::public.user_role[])) with check (public.has_any_role(array['admin','editor','author']::public.user_role[]));
create policy "public read settings" on public.site_settings for select using (key = 'site');
create policy "admins manage settings" on public.site_settings for all to authenticated using (public.has_any_role(array['admin']::public.user_role[])) with check (public.has_any_role(array['admin']::public.user_role[]));

create view public.published_teachings with (security_invoker = true) as
select
  t.id,
  t.content_type,
  t.published_at,
  t.search_document,
  jsonb_build_object(
    'id',t.id,'title',t.title,'slug',t.slug,'subtitle',t.subtitle,'excerpt',t.excerpt,'body',t.body_html,
    'contentType',t.content_type,'featuredImage',t.featured_image_url,'imageAlt',coalesce(t.image_alt,''),
    'videoUrl',t.video_url,'videoProvider',t.video_provider,'audioUrl',t.audio_url,'audioDuration',t.audio_duration_seconds,
    'audioDownloadEnabled',t.audio_download_enabled,'transcript',t.transcript,'status',t.status,'featured',t.featured,
    'commentsEnabled',t.comments_enabled,'publishedAt',t.published_at,'createdAt',t.created_at,'updatedAt',t.updated_at,
    'readingMinutes',t.read_minutes,'mediaMinutes',t.media_minutes,'seoTitle',t.seo_title,'seoDescription',t.seo_description,
    'socialImage',t.social_image_url,'seriesOrder',t.series_order,'tags',t.tags,
    'author',jsonb_build_object('id',a.id,'name',a.name,'slug',a.slug,'role',a.role_title,'bio',a.bio,'image',a.profile_image_url,'socials',a.social_links),
    'series',case when s.id is null then null else jsonb_build_object('id',s.id,'title',s.title,'slug',s.slug,'description',s.description,'image',s.cover_image_url,'featured',s.featured,'teachingCount',(select count(*) from public.teachings st where st.series_id=s.id and st.status='published')) end,
    'topics',coalesce((select jsonb_agg(jsonb_build_object('id',tp.id,'name',tp.name,'slug',tp.slug,'description',tp.description,'accent',tp.accent) order by tp.name) from public.teaching_topics tt join public.topics tp on tp.id=tt.topic_id where tt.teaching_id=t.id),'[]'::jsonb),
    'scriptureReferences',coalesce((select jsonb_agg(sr.reference_text order by sr.display_order) from public.scripture_references sr where sr.teaching_id=t.id),'[]'::jsonb)
  ) as payload
from public.teachings t
join public.authors a on a.id=t.author_id
left join public.series s on s.id=t.series_id
where t.status='published' and t.published_at <= now();

grant select on public.published_teachings to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
  ('teaching-images','teaching-images',true,8388608,array['image/jpeg','image/png','image/webp','image/avif']),
  ('author-images','author-images',true,8388608,array['image/jpeg','image/png','image/webp','image/avif']),
  ('event-images','event-images',true,8388608,array['image/jpeg','image/png','image/webp','image/avif']),
  ('audio','audio',true,104857600,array['audio/mpeg','audio/mp4','audio/x-m4a','audio/wav']),
  ('avatars','avatars',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "public read WDM media" on storage.objects for select using (bucket_id in ('teaching-images','author-images','event-images','audio','avatars'));
create policy "staff upload WDM media" on storage.objects for insert to authenticated with check (bucket_id in ('teaching-images','author-images','event-images','audio') and public.has_any_role(array['admin','editor','author']::public.user_role[]));
create policy "staff update WDM media" on storage.objects for update to authenticated using (bucket_id in ('teaching-images','author-images','event-images','audio') and public.has_any_role(array['admin','editor','author']::public.user_role[]));
create policy "editors delete WDM media" on storage.objects for delete to authenticated using (bucket_id in ('teaching-images','author-images','event-images','audio') and public.has_any_role(array['admin','editor']::public.user_role[]));
create policy "members upload own avatar" on storage.objects for insert to authenticated with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "members update own avatar" on storage.objects for update to authenticated using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "members delete own avatar" on storage.objects for delete to authenticated using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
