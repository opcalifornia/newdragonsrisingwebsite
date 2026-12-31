# New Dragons Rising

The online home of the Mestizo Method: a Filipino martial arts association
in Stockton, CA, founded by Grandmaster Rudy Torres, teaching Esgrima,
Taekwondo and Kenpo, with Kali and Arnis taught under Esgrima.

- **Plan:** [`docs/VISION.md`](docs/VISION.md) — audiences, journeys, revenue, roadmap.
- **What the owner still has to supply:** [`docs/NEEDS-FROM-CLIENT.md`](docs/NEEDS-FROM-CLIENT.md).
- **Going live:** [`docs/DEPLOY.md`](docs/DEPLOY.md).
- **What the old Wix site got wrong:** [`content/source/CLIENT-AUDIT.md`](content/source/CLIENT-AUDIT.md).

## Stack

Next.js 16 (App Router; note `src/proxy.ts`, not `middleware.ts` — read
`node_modules/next/dist/docs/` before writing Next code, this version
differs from older ones), React 19, TypeScript, Tailwind v4, Framer
Motion, React Three Fiber. Postgres through `pg`, Stripe, Resend, Mux.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
npm run lint
```

No environment variables are needed to run locally: with no
`DATABASE_URL` an embedded Postgres (PGlite) starts in-process and keeps
its data in `.data/`. To open `/admin` locally, put `SEED_ADMIN_EMAIL` and
`SEED_ADMIN_PASSWORD` (12+ characters) in `.env.local` and sign in with
them. Everything else is in [`.env.example`](.env.example).

## The one rule: nothing invented

No testimonial, student count, rank, schedule, price, credential or
lineage fact appears on this site unless the association supplied it or
its own old site said it. Three mechanisms keep that true:

1. **Empty data files with a `TODO(client)`.** Schedule, kids program,
   ranks, testimonials, affiliates, videos, the size guide, the
   free-shipping threshold: each is an empty value in `src/lib/data/` or
   `src/lib/site-config.ts`, and the section that would show it is not
   rendered until it has content.
2. **Sample data, flagged.** Where a feature can't be shown working
   without *something* (the shop, seminars, lesson outlines, a bundle,
   the first-class guide) the record carries `sample: true`. It renders
   with a "Sample" badge and **is filtered out of a Vercel production
   deploy** (`src/lib/sample-data.ts`). `NDR_HIDE_SAMPLE_DATA=1` previews
   that anywhere.
3. **`/admin` lists every gap**, read from the data files themselves
   (`src/lib/setup-status.ts`), so the list can't go stale.

What *is* real: the crest and photography (from the old site, with the
owner's rights), the three course titles, taglines, descriptions and
prices, the three blog posts in full, the instructor biographies, the
Mestizo Method history, the contact details.

## Map

| Route | What it is |
|---|---|
| `/` | Hero with the crest medallion, intent router, vision, the Method, the floor, courses, family |
| `/academy` | The catalogue, laid out like a streaming service: a featured billboard, then sideways rows (continue training, my list, then each art: its path in order, its free lessons, its other lessons, or a "being prepared" card when it has no course yet; then reads and instructors), then bundles, all-access, testing |
| `/modules/[slug]` | Course page: what it is, where it comes from, enrollment, the lesson list |
| `/modules/[slug]/[lesson]` | Lesson player: the video (or why there isn't one yet), mark as finished, next lesson, the rest of the course |
| `/trial` | Free first unit + the five-day email challenge. The form is two steps: where you'll train and which art, then name and email. Picking a city files the signup as that city's class request |
| `/faq` | Questions and answers, assembled from the site's own data (`src/lib/data/faq.ts`) |
| `/academy/testing` | Rank test by video link or in person; instructor reviews in `/admin` |
| `/account`, `/account/certificates/[slug]` | Progress, orders, printable certificates |
| `/arts`, `/arts/[slug]` | The three arts (Esgrima, Taekwondo, Kenpo): what each is, what is taught under it (Kali and Arnis, under Esgrima), its courses, where to train it, whose background includes it. The grouping lives in `src/lib/data/arts.ts` |
| `/train`, `/classes/[slug]` | Stockton, the home school: schedule, first-class guide, trial booking, map; a local page per art and per name taught under one |
| `/sacramento` | The second location's recruiting page: who it's for, first class, lineage, intro-class request |
| `/affiliates`, `/schools` | School affiliation, instructor certification, directory by state |
| `/seminars` | Events with `Event` data, `.ics`, recordings, host-a-seminar |
| `/shop` | By need, starter kit, size guide, digital products. Every card has its own Add to cart button (with a size or length picker where one is needed); the picture and name still open the product page |
| `/blog`, `/glossary`, `/videos`, `/about/lineage` | The content engine |
| `/community` | Door to a moderated outside space (no public posting here) |
| `/admin` | Leads, trial signups, tests, enrollments, orders, setup checklist |

Old Wix URLs (`/post/*`, `/english-*`, `/accessibility-statement`,
`/groups`, `/members`, `/service-page/*`, `/book-online`) redirect
permanently — see `next.config.ts`.

## Locations

`src/lib/data/locations.ts` holds one record per city (Stockton, the home
school; Sacramento, the second location) and is the only place a city's
address, schedule, kids program, phone or contact is written down. The
pages, the footer, the structured data and the calendar files all read
it, and a missing fact renders as "to be announced" rather than a guess.

- **Switcher.** `LocationSwitcher` is navigation between `/train` and
  `/sacramento`, and an in-place toggle on `/contact` and in the homepage
  chooser. The choice is remembered in the visitor's browser
  (`ndr-location`), and `/contact?location=sacramento` opens on that city.
- **Lead tagging.** Class requests and contact messages carry the city
  and are stored in `leads.location`. `/admin` shows the city on every
  lead and filters by it (`/admin?location=sacramento`).
- **Lead routing.** `src/lib/lead-routing.ts`: Stockton and
  association-wide leads go to the association inbox; Sacramento leads go
  only to `SACRAMENTO_LEADS_EMAIL`, with no fallback to Stockton.
- **Search.** One `SportsOrganization` serving both cities, plus a
  `SportsActivityLocation` for each city that has a street address
  (`src/lib/structured-data.ts`). Sacramento's is emitted automatically
  once its address is filled in.

## Data layer

`src/lib/db/client.ts` exposes one `sql()` function. `DATABASE_URL` set →
Postgres via `pg`. Unset → embedded Postgres, on disk in `next dev`, in
memory otherwise. Every store (`users`, `enrollments`, `orders`, `leads`,
`challenge`, `rank-tests`, `subscriptions`) is written once, in SQL,
against that function.

```bash
npm run db:migrate   # applies db/migrations/*.sql not yet applied
SEED_ADMIN_EMAIL=… SEED_ADMIN_PASSWORD=… npm run db:seed   # the owner account
```

Admin is granted only by the seed, never by public sign-up, so knowing the
owner's email is not enough to reach `/admin`. Every admin page and action
re-checks the role against the database.

## The Academy screen

`/academy` is prerendered for everyone. What a signed-in student owns and
has finished is fetched afterwards from `/api/academy/progress`, which
adds the "Continue training" row, the "Yours" tags and "Resume" on the
billboard without making the page render per request. "My list" is kept
in the visitor's own browser (localStorage), so it works signed out and
does not follow a student to another device. The billboard changes course
every eight seconds, has a pause button, and stays still under reduced
motion. Lesson rows and lesson pages only exist for a course whose
outline is public: while an outline is a stand-in they show (badged) in
previews and are withheld on the live site, where lesson URLs return 404.
Progress is counted in finished lessons; where a student stopped inside a
video is not stored.

## Money

Prices are resolved on the server from `src/lib/data/*`; a checkout
request names what to buy and never carries a price. Fulfillment happens
only in the Stripe webhook (`src/app/api/webhooks/stripe/route.ts`):
course and bundle enrollment, all-access, shop orders, seminar tickets.
Without `STRIPE_SECRET_KEY` the buy buttons say payments aren't connected,
and a logged-in visitor can open a course without paying so the lesson
flow can be tried — that door closes the moment Stripe is configured.

**Not exercised against live accounts in this build:** Stripe, Resend and
Mux. Each is coded to its documented API and fails safe when its key is
missing; make one real test purchase, send, and playback before launch.

## Leads and email

Every form posts to `/api/contact`, which writes a row to `leads` first
and then emails the dojo. Either succeeding counts, so nothing is lost
while email is unconnected — it shows in `/admin`. A free-lessons signup
can start the five-day challenge (`src/lib/data/challenge.ts`); Vercel
Cron hits `/api/cron/challenge` daily (`vercel.json`, needs `CRON_SECRET`).

## Brand

- Palette sampled from the crest: red `#E41209`, dragon gold `#C1AC4D`
  (`src/app/globals.css` documents each token's contrast).
- The crest medallion (`src/components/brand/crest-medallion.tsx`) is a
  CSS 3D coin in the server HTML; desktops with a fine pointer upgrade to
  a lit WebGL coin after the page is idle. Phones keep the CSS coin.
- The homepage's "tools of the art" section
  (`src/components/home/weapons-showcase.tsx`) pins a stage while four
  short chapters scroll over it. The words and a still picture are in the
  server HTML. The WebGL scene (`src/components/three/weapons-scene.tsx`:
  two rattan sticks and a training blade, shaped and painted in code,
  nothing fetched) loads on phones and desktops alike, but only once the
  section is near the screen, and never with reduced motion or Save-Data.
  It stops drawing when scrolled away. The objects are illustrations, not
  models of the shop's products.
- Hero film: drop `public/media/hero-loop.mp4` and the hero plays it.
- `Reveal` never hides content that is on screen at load, and nothing is
  hidden without JavaScript.

## Quality bar (measured on this branch)

Lighthouse mobile, simulated throttling: performance 94–100,
accessibility 100, best practices 100, SEO 100 on home, academy, shop,
train, a course page and the trial page. axe-core WCAG 2.0–2.2 A/AA: zero
violations across 33 pages at 390 px and 1440 px. ESLint: clean.
