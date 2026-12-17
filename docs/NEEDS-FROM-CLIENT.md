# What the site needs from you

Everything below is built and waiting. Each item says what to send, where
it goes, and what the site does until it arrives. `/admin` shows the same
list live.

## Tonight, if you can

| # | Send me | Shape | Until then |
|---|---|---|---|
| 1 | **Class schedule** | One line per class: day · start–end · class name · who it's for · instructor · open to first-timers? | `/train` hides the timetable; booking asks "when are you free?" |
| 2 | **Do you teach kids?** | Yes/no, minimum age, own classes or mixed with adults | Kids block hidden everywhere |
| 3 | **First-class answers** | Confirm or correct the five on `/train` (uniform? loaner sticks? sparring on day one?) | Shown with a "to confirm" badge in previews, hidden on the live site |

## Content

| # | Send me | Where it goes | Until then |
|---|---|---|---|
| 4 | **Real lesson outlines** for each course (unit and lesson titles), who teaches each, the Arnis course's level | `src/lib/data/modules.ts` | Sample outlines, hidden on the live site |
| 5 | **Rank names** in order, colours if any, what each requires, which can be tested by video, test fees | `src/lib/data/ranks.ts` | Path shown by level only; testing unpriced |
| 6 | **Products**: name, price, variants, photos, what's in the starter kit; a size chart; the free-shipping threshold and flat shipping rate | `src/lib/data/products.ts`, `src/lib/site-config.ts` | Sample products, hidden on the live site |
| 7 | **Seminars**: title, start/end time, place, price, who teaches | `src/lib/data/events.ts` | Sample events, hidden on the live site |
| 8 | **Testimonials**: 3–6 real quotes with name, what they train, and their OK — or short videos | `src/lib/data/testimonials.ts` | Section and page don't exist |
| 9 | **Bundle and all-access prices** | `src/lib/data/academy.ts` | Sample bundle hidden on live; all-access hidden |
| 10 | **Instructor certification**: the steps and the fee; affiliate dues | `src/lib/data/affiliates.ts` | "Requirements are set with each candidate" |
| 11 | **Affiliate schools** already confirmed | `src/lib/data/affiliates.ts` | Directory lists headquarters only |
| 12 | **Social links** (the real Facebook and Instagram — the old site linked to Wix's own) and the **community** invite link | `src/lib/site-config.ts` | Icons and link hidden |
| 13 | **Who is in each photo.** Only GM Torres and Datu Elsa Torres are matched to portraits (the old site named them). For the dojo photos, tell me who's who and I'll put faces on the other six instructor pages | `content/instructors/*.mdx` | Initials panels |
| 14 | **Lineage**: dates, who GM Torres trained under, the story of the Torres Dojo and Menehune system, old photographs with names and years | `src/lib/data/lineage.ts` | Archive holds only what's already written down |
| 15 | **A vector logo** (SVG/AI/EPS) from Jordan Corralejo. The crest on the site is cut from the 1080 px JPEG on the old site; it's clean at screen sizes but won't hold up on a banner or embroidery, and auto-tracing artwork this detailed isn't clean | `public/brand/` | Raster crest |

## To film

| # | What | Spec |
|---|---|---|
| 16 | **Hero loop** | ~10 s, landscape, no sound needed, slow movement, under 4 MB → `public/media/hero-loop.mp4` |
| 17 | **The free unit** of Esgrima Basics | These are the lessons a stranger sees first |
| 18 | The rest of each course; one lineage interview with GM Torres | Upload to Mux; put each playback id on its lesson |

## Accounts (I can't create these for you)

Vercel, a Postgres database, Resend, Stripe, Mux. Steps and what to copy
where are in [`DEPLOY.md`](DEPLOY.md).

## Before launch

- **Attorney review** of all six legal pages; the Liability Waiver must
  not collect a signature until reviewed. The banners stay until then.
- One real test of each integration: a purchase, an email, a lesson play.
