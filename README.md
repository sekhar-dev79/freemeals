# FreeMeals.in

Mobile-first community discovery for free meals, Annadhanams and food distributions.

## Run locally

```bash
npm install
npm run dev
```

The current UI uses clearly marked local demo events so the experience works before Supabase credentials exist. Replace the demo service with Supabase reads before launch; never publish demo events as real events.

## Environment

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Only the public publishable key belongs in Vite variables; never expose a service-role key.

## Supabase

Create a Supabase project and run `supabase/migrations/001_initial_schema.sql` in the SQL editor or through the Supabase CLI. Configure an admin user with `app_metadata.role = admin` using a trusted server-side process. Extend the commented admin policies in the migration before enabling the admin route.

## Deploy

Run `npm run build`, import the repository into Vercel/Netlify/Cloudflare Pages, and set the two environment variables. Vercel SPA rewrites are included in `vercel.json`, so `/meal/:id`, `/explore`, and `/admin` resolve correctly after a refresh. Use HTTPS for geolocation. Seed only real, approved events.

## MVP notes

The core flow is implemented: find near me, explore list/map, view detail, directions, sharing, and moderated submission UX. The map surface is a lightweight map-style MVP visualization; connect `react-leaflet` markers and a tile provider in the next pass when the Supabase-backed event volume requires live cartography. Admin authentication/moderation is intentionally not exposed until Supabase auth and role claims are configured.
