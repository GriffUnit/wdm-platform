# WDM — Word Discipleship Movement

WDM is a production-oriented Christian teaching and discipleship platform built around a single editorial journey:

> Teaching → Scripture → Series → Conversation → Discipleship

The application combines a premium publication, video and podcast library, discipleship resource hub, event platform, moderated community, and protected publishing workspace. It is built with Next.js App Router, React, strict TypeScript, Tailwind CSS, Supabase, TipTap, Zod, and React Hook Form.

![WDM social preview](./public/og.png)

## What is included

### Public experience

- Editorial homepage with featured teaching, latest releases, series, topic pathways, event promotion, and newsletter signup
- Unified teaching model for articles, video, audio/podcast, and mixed-media content
- Dedicated Read, Watch, Listen, Teachings, Series, Topics, Authors, Events, Search, About, Contact, Account, Privacy, and Terms experiences
- Adaptive teaching pages with privacy-enhanced video embeds, persistent audio playback, transcripts, Scripture references, series context, topics, author profiles, sharing, threaded discussion, and related content
- Full-text search and media/topic/series/sort filtering
- Event schedules, speakers, structured data, capacity-safe registration, duplicate protection, confirmation references, and optional Resend email
- Moderated member comments with replies, staff responses, rate limits, and three-level thread enforcement
- Newsletter and contact forms with honeypots, validation, sanitization, rate limiting, duplicate handling, and accessible completion/error states
- Dark mode, responsive navigation, keyboard focus, skip link, reduced-motion support, loading/empty/error/404 states, and mobile-first layouts

### Administration

- Protected responsive dashboard at `/admin`
- Server-enforced `member`, `author`, `editor`, and `admin` roles
- Unified TipTap teaching editor with article/video/audio fields, series ordering, topics, Scripture references, publishing states, SEO fields, previews, unsaved-change protection, and local autosave
- CRUD management for series, topics, authors, and events
- Supabase Storage media manager for image and audio uploads
- Comment approval/rejection/spam/pinning controls
- Registration confirmation/cancellation/check-in controls and injection-safe CSV export
- Newsletter subscriber, contact status, user role, and site settings management

### Discovery and SEO

- Route-level metadata and canonical URLs
- Open Graph and social cards
- `Article`, `VideoObject`, `AudioObject`, `Event`, `Organization`, and breadcrumb JSON-LD
- Dynamic sitemap, robots rules, web app manifest, and SVG app icon
- Local variable fonts through `next/font/local`, with no runtime font dependency

## Architecture

```text
app/
  (public)/          Public pages and content routes
  admin/             Protected publishing and operations workspace
  api/               Validated server mutation endpoints
  auth/callback/     Supabase email/OAuth callback
components/
  admin/             Editor and administration components
  audio/             Persistent playback system
  forms/             Public and account forms
lib/
  supabase/          Browser, server-cookie, and service-role clients
  data.ts            RLS-aware public data access layer
  admin-data.ts      Server-only administrative data access
  validation.ts      Shared Zod contracts
  sanitize.ts        Rich-text and plain-text sanitization
supabase/
  migrations/        Complete schema, functions, triggers, RLS, and Storage policies
  seed.sql            Repeatable editorial sample catalogue
tests/               Catalogue, validation, and utility behavior tests
```

Public pages query RLS-protected Supabase tables and the `published_teachings` security-invoker view. When Supabase is intentionally absent in local development, the app uses the rich catalogue in `lib/demo-data.ts`; once Supabase credentials are present it never silently replaces database failures with demo content.

All mutations cross a server route, validate with Zod, sanitize user text, apply request throttling where appropriate, verify the authenticated user on the server, and use the service-role client only after authorization. The service key is never imported into a client component.

## Local setup

Requirements:

- Node.js 20.9 or newer
- npm 10 or newer
- Docker Desktop, only when using the local Supabase stack
- Supabase CLI, available through `npx supabase`

Install and start the interface in demo mode:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With no Supabase values the public site uses the built-in catalogue and the development admin is available for UI review. Public write forms deliberately report that storage is not configured.

## Supabase setup

### Local Supabase

```bash
npx supabase start
npx supabase db reset
```

`db reset` applies `supabase/migrations/202608280001_initial_schema.sql` and then `supabase/seed.sql`. Copy the local API URL, anon key, and service-role key printed by the CLI into `.env.local`.

### Hosted Supabase

1. Create a Supabase project.
2. Link the folder: `npx supabase link --project-ref YOUR_PROJECT_REF`.
3. Apply the schema: `npx supabase db push`.
4. Run `supabase/seed.sql` in the SQL editor only if sample editorial content is wanted.
5. Add the environment variables shown below to the deployment platform.
6. In Authentication → URL Configuration, set the production Site URL and add `https://YOUR_DOMAIN/auth/callback` as a redirect URL.

The migration creates:

- publishing, people, topic, Scripture, community, event, registration, subscriber, contact, media, profile, and settings tables
- search indexes, integrity checks, update triggers, user-profile provisioning, comment thread validation, and an atomic event-registration function
- row-level security for every public table
- separate public-read, member-owned, author-owned, editor, and administrator policies
- public Storage buckets with staff-only upload/delete policies and member-owned avatar paths

### First administrator

1. Sign up through `/login`.
2. In Supabase SQL Editor, run the following with the new user email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_EMAIL');
```

3. Add the same address to `ADMIN_EMAILS` as a defensive runtime override.

Database role values are authoritative for RLS. `ADMIN_EMAILS` does not replace the database assignment for direct Supabase policies.

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonicals, metadata, sitemap, and share URLs |
| `NEXT_PUBLIC_SUPABASE_URL` | For persistence | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For persistence | Browser/server-cookie client key governed by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin and public writes | Server-only privileged key; never expose it with a `NEXT_PUBLIC_` prefix |
| `ADMIN_EMAILS` | Recommended | Comma-separated emergency admin allowlist |
| `RESEND_API_KEY` | Optional | Registration confirmation delivery |
| `RESEND_FROM_EMAIL` | Optional | Verified sender used by Resend |
| `NEXT_PUBLIC_CONTACT_*` | Optional | Public email/phone identity |
| `NEXT_PUBLIC_*_URL` | Optional | Social profile links; blank values are hidden |

Restart the Next.js process whenever environment variables change.

## Authentication and authorization

- Login supports magic links and password authentication through Supabase Auth.
- `proxy.ts` refreshes cookie-backed sessions without trusting the cookie as authorization proof.
- Server code calls `supabase.auth.getUser()` before loading a profile role.
- Admin layouts and every mutation endpoint authorize independently.
- Authors can create and update only their linked author record's drafts.
- Editors manage publishing, events, registrations, media, and moderation.
- Administrators additionally manage roles and global settings.
- RLS remains the final database boundary even if a client calls Supabase directly.

For social providers, enable the provider in Supabase and add its credentials there; the callback route already exchanges the authorization code and validates safe local redirects.

## Content workflow

1. Create authors, topics, and optional series.
2. Upload cover art or audio in Media and copy its public URL.
3. Create a teaching and select Article, Video, Audio, or Mixed media.
4. Add content, attribution, Scripture, series order, topics, transcript, image description, and SEO text.
5. Save a draft, schedule it with a timezone-aware publication time, or publish immediately.
6. Review the public detail page, related teachings, structured data, and comment setting.

Published public data is selected through RLS. Drafts and scheduled records are visible in the admin teaching editor through the server-only administration layer.

## Email behavior

Resend is optional. Registrations are committed before email is attempted, so a delivery outage never loses a valid booking. Without `RESEND_API_KEY`, local development logs the stored confirmation reference and the UI still gives the registrant a receipt.

Before production delivery, verify `RESEND_FROM_EMAIL` in Resend. Configure SPF and DKIM for the sending domain.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The test suite covers unified catalogue filtering and ranking, input and media validation, consent/honeypot protections, URL/embed helpers, and duration formatting.

## Deployment

Deploy the Next.js application to any Node-compatible Next.js host and point it at the hosted Supabase project. The runtime requires server route handlers and must not be deployed as a purely static export.

Production checklist:

- set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin
- add all Supabase and optional Resend secrets to the hosting environment
- configure Supabase auth redirects for the final origin
- assign at least one database administrator profile
- replace seed contact/social values and confirm event timezones
- verify Storage bucket limits and organization-specific retention policy
- verify Resend domain authentication and reply-to handling
- run the four quality commands above from a clean checkout
- test one magic-link login, comment moderation, registration confirmation, CSV export, media upload, and scheduled publication
- monitor server errors, Supabase logs, email delivery, and database backups

## Security notes

- Never expose or log `SUPABASE_SERVICE_ROLE_KEY`.
- Rich teaching HTML is allowlist-sanitized before storage and before rendering.
- Public free text is stripped to plain text before persistence.
- Registration capacity is checked inside a row-locking database function, preventing concurrent overbooking.
- CSV cells beginning with spreadsheet formulas are escaped.
- Comment status, pinning, official responses, profile roles, and publishing mutations are server-authorized.
- The in-memory rate limiter is appropriate for a single Node process. At large multi-region scale, replace it with a shared Redis/Upstash limiter while retaining the same route contracts.
- Define a privacy retention period for contact messages and event registrations appropriate to the organization and jurisdiction.

## Design system

The visual language uses warm ivory, charcoal, muted gold, and deep olive; Cormorant Garamond for editorial display; Manrope for readable interface text; restrained movement; generous Scripture-focused composition; and dark-mode equivalents. Theme values and reusable interface classes live in `app/globals.css`.

---

Built for the invitation: **Come and grow in the Word.**
#   w d m - p l a t f o r m  
 