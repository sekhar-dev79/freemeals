# FreeMeals

Free meals, free tools, and free help, all in one place: [freemeals.site](https://www.freemeals.site)

- **Free Meals** (`/food`): a directory of annadhanams, community kitchens and food distributions in India.
- **Free Tools** (`/tools`): browser-based tools for students. Listed, not built yet.

Built with Next.js, TypeScript and Supabase, and hosted on Vercel.

## Set up

Needs Node 20.9 or later.

```bash
npm install
npm run dev
```

Without a database, `npm run dev` shows three listings marked "Sample, not a real meal". Production builds never show them.

To use a database, copy `.env.example` to `.env.local`:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The publishable key. Never a secret or service-role key |

The older `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_ANON_KEY` names still work.

## Database

Run the files in `supabase/migrations/` in order. Numbers 003 and 004 were never in this repository.

**On the existing database, run only `009_food_section.sql`,** after exporting the `meals` table. It adds columns and a
table without changing or removing any listing, and the previous version of the site keeps working after it.
Run it before deploying: listings show without it, but new submissions need it.

An admin is a Supabase user whose `app_metadata` contains `"role": "admin"`. Set this from the Supabase dashboard's SQL
editor or a trusted server, never from the site.

## Moderate listings

Sign in at `/admin`. New meals arrive as pending and are public only after you choose **Approve**, which also sets the
"Verified on" date. `/admin/reports` shows problems visitors have reported.

## Where things are

```
app/               pages: hub, food, tools, about, admin
components/        shared interface pieces
lib/meals/         listing data, schedules, filters and form checks
lib/tools/         the tool registry
supabase/          database migrations
tests/             unit tests
```

All dates and times are Indian Standard Time (`lib/meals/schedule.ts`). Colours, type and spacing are tokens at the top of
`app/globals.css`.

## Check your changes

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Deploy

Vercel builds and deploys on push. The two environment variables must be set in the Vercel project.
