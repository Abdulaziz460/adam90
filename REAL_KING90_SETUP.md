# RealKing90 setup

This branch turns the app into a RealKing90 real estate website for buyer and seller lead capture.

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Add listings in the `listings` table.
4. Add these Cloudflare Worker secrets:

```bash
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

The site shows curated sample listings until Supabase is configured.

## HubSpot

Create a HubSpot private app token with contact write access, then add:

```bash
wrangler secret put HUBSPOT_PRIVATE_APP_TOKEN
```

Lead details are stored in Supabase and sent by email/Sheets. HubSpot receives a standard contact using email, first name, last name, phone, and lead lifecycle stage.

## Google Sheets

Set up a webhook endpoint that appends incoming JSON to your lead sheet, then add:

```bash
wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL
```

Expected fields: `createdAt`, `leadType`, `name`, `email`, `phone`, `market`, `budget`, `propertyType`, `timeline`, `message`.

## Email notifications

This implementation uses Resend for email delivery.

```bash
wrangler secret put RESEND_API_KEY
wrangler secret put LEAD_NOTIFICATION_EMAIL
```

If `LEAD_NOTIFICATION_EMAIL` is not set, notifications default to `ibrahimabdulazeez490@gmail.com`.

## Deploy

```bash
npm run deploy
```

Then point `realking90.com` at the deployed Cloudflare Worker route.
