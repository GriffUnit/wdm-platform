# WDM Publisher Studio

Open `/studio`. Use the same Supabase project as the public WDM application. No credentials belong in the repository.

## Enable the administrator
1. In Supabase Authentication enable Email with password. Invite the administrator or create the user privately. Google remains available when configured.
2. Assign the verified user's UUID the admin role in the existing profiles table. Follow the README's first-administrator instructions. Assign the role by ID before changing email. An address listed only in ADMIN_EMAILS can lose its override after an address change. Remove obsolete overrides.
3. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in Vercel. The service role is server-only. Allow the production /auth/callback URL in Supabase.
4. Apply pending migrations to the same database using the normal Supabase deployment process. Never reset production to enable reports.

## Publishing
Articles can use the existing WDM authors and published series. Create missing records in the existing admin workspace. Use the right-hand Article placement and Part number fields for ordered series. The editor supports rich text, plain-text import, uploaded images, and an optional YouTube link on an ordinary article. Public articles use /teachings/<slug>. Confirm deletion to remove an article. Existing public navigation and homepage curation are unchanged.

## Readership
The studio reports the last 30 days of public page views, daily unique browser counts summed over the period, article opens, approximate active seconds per open, countries and approximate cities. The map and tables use the same counts. Geography depends on the hosting provider's Vercel headers. Missing geography remains unknown. Counts begin after the migration and deployment. A first-party reader ID expires after 30 days. Browser tracking respects Do Not Track and excludes studio, member login and account pages. Review the site's privacy notice and consent requirements before enabling analytics.
