# FreeMeals

Free meals, free tools, and free help, all in one place: [freemeals.site](https://www.freemeals.site)

- **Free Meals** (`/food`): a directory of annadhanams, community kitchens and food distributions in India.
- **Free Tools** (`/tools`): 49 tools for students that work on files inside the browser, without uploading them.
- **Free Resources** (`/resources`): links to free courses, books, software and scholarships.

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
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The publishable key |
| `SUPABASE_SECRET_KEY` | The secret key, used only on the server to save forms. It bypasses every access rule, so never commit or share it, and never give it a `NEXT_PUBLIC_` name |

The older `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_ANON_KEY` names still work.

## Database

Run the files in `supabase/migrations/` in order. Numbers 003 and 004 were never in this repository.

**On the existing database, export the `meals` table, then run `009_food_section.sql`,
`010_admin_and_security.sql` and `011_contact_messages.sql`** in that order, just before deploying. No listing, report or log entry is changed or removed. The version of the site from before the hub
stops working once 010 has run, because 010 makes private columns private.

### Admins

An admin is a Supabase user whose `app_metadata` contains `"role": "admin"`. Create the user in the Supabase dashboard,
then run this in its SQL editor:

```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = 'name@example.com';
```

Also turn off new sign-ups in the dashboard's authentication settings. The site has no use for them.

If an admin with two-step sign-in loses their phone, remove the second step, and they can sign in with just a password:

```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'name@example.com');
```

## Moderate listings

Sign in at `/admin`. It opens on the listings waiting for review.

| Status | Who sees it | What you can do |
|---|---|---|
| Pending | Admins | Approve or reject |
| Verified | Everyone, with a "Verified on" date | Mark verified today, or close |
| Closed | Only people with the link, marked as no longer running | Reopen |
| Rejected | Admins | Approve after all |

Every listing can also be edited or deleted. **Reports** shows problems visitors have sent. **Messages** holds the contact form. **Activity log** records every
change with the time and the admin's email, and can't be edited from the site. **Security** turns on two-step sign-in.

In the database, Verified is stored as `approved` and Closed as `expired`.

## Spam limits

Each connection can send 10 listings, 10 reports and 5 messages an hour, and the whole site accepts 200 listings, 500
reports and 200 messages an hour. The numbers are in `submit_meal`, `report_meal` and `send_contact_message`. Connections are stored as one-way codes, not IP
addresses, and deleted once they are a day old, when the next form is sent.

## Where things are

```
app/               pages
components/        shared interface pieces
lib/meals/         listing data, schedules, filters and form checks
lib/processing/    the work each tool does, kept apart from its screen
lib/tools/         the tool registry, with each tool's text
lib/resources/     the list of links on /resources
tools/             the screen for each tool
workers/           background workers for slow jobs
e2e/               browser tests
supabase/          database migrations
tests/             unit tests
```

All dates and times are Indian Standard Time (`lib/meals/schedule.ts`). Type and spacing are tokens at the top of
`app/globals.css`.

## Colour themes

Visitors choose from the themes in `lib/themes.ts`, each with a light and a dark version. To add one, copy a theme there and change
its colours. `npm test` fails if any text would be hard to read or two sections would look alike.

## Add a tool

1. Add an entry to a file in `lib/tools/defs/`. This gives the tool its page, search entry, sitemap line and sharing picture.
2. Put the calculation in `lib/processing/`, with tests in `tests/`.
3. Build the screen in `tools/<category>/`. Use the shared parts in `components/tools/`: `FileDropzone` for files, `useTask` with
   `TaskStatus` for progress and errors, and `ResultPanel` for downloads.
4. Add the screen to `components/tools/ToolRunner.tsx`. A test fails if you forget.
5. Add a test to `e2e/` that runs the tool on a real file and checks the output.

A finished file can be carried straight into another tool. `lib/tools/chain.ts` lists which tools suit which kind of file.

Tools must never send a file or its contents anywhere. The browser tests fail if one tries.

## Add a resource

Add it to `lib/resources/list.ts`, with the official site's address and your own description. Then run `npm run check-links`,
fix anything it reports, and update `RESOURCES_CHECKED`.

## Check your changes

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run e2e
```

`npm run e2e` needs a build first. The first time, install its browser with `npx playwright install chromium`.

## Media files

`npm run dev` and `npm run build` copy the PDF and FFmpeg engines from `node_modules` into `public/vendor/`, so visitors get
them from this site and not from another company. FFmpeg is under the GNU GPL. The terms page links to its source code, and
that link must stay. The font in `assets/` is Anek Latin, under the SIL Open Font License.

There are two reserved advert slots, marked by comments that start with `Ad slot:`. Both are empty.

## Deploy

Vercel builds and deploys on push. All three environment variables must be set in the Vercel project. Mark
`SUPABASE_SECRET_KEY` as sensitive. Without it the site still shows meals, but can't save new ones or reports.
