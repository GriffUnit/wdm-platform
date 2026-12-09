# Activate WDM giving

The checkout accepts one-time GHS gifts. Mobile money uses Flutterwave's hosted checkout. Bank transfer creates a temporary receiving account for that gift. The temporary account shown to a donor is separate from the ministry's settlement account.

1. The WDM owner must activate a Ghana Flutterwave merchant account, complete the provider's identity or organisation checks, and add and verify the intended settlement bank account in Flutterwave. Confirm that Ghana mobile money and GHS bank transfer are enabled for the merchant. The supported networks are determined at checkout. Do not send account credentials in chat or commit them to GitHub.
2. Apply the WDM Supabase migrations, including the studio readership and giving migrations. For an already linked project use the normal migration process, e.g. supabase db push after reviewing pending migrations. Do not reset production.
3. In the Vercel environment configure NEXT_PUBLIC_SITE_URL to the canonical HTTPS site, the existing Supabase settings, FLW_SECRET_KEY to the Flutterwave v3 secret key, and FLW_WEBHOOK_SECRET to a strong separate webhook secret shared with Flutterwave. Both FLW variables are server-only.
4. Register https://YOUR-WDM-DOMAIN/api/giving/webhook in Flutterwave. Set its secret hash to FLW_WEBHOOK_SECRET and enable webhook retries. Redeploy after changing environment variables.
5. Use a test merchant key and a preview deployment first. Test successful, cancelled and pending payments for each enabled method. Verify receipts and callbacks against the provider dashboard. Switch to live credentials only when the WDM owner is ready and the live settlement bank is confirmed.

Payment status is confirmed by server-side verification of the stored gift reference, currency and amount. WDM never asks donors for a mobile money PIN or online banking password. If Flutterwave cannot verify a gift, the site makes no success claim. A successful website deployment alone does not activate collections or establish settlement.
