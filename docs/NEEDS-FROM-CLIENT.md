# What the site needs from you

Everything below is built and waiting. Each item says what to send, where
it goes, and what the site does until it arrives. `/admin` shows the same
list live.

## Sacramento (the second location)

Everything for Sacramento lives in one record in
`src/lib/data/locations.ts`, except the inbox, which is an environment
variable. Each gap shows honest public wording ("to be announced") and,
in previews only, a dashed **TODO** marker beside it.

| # | Send me | Where it goes | Until then |
|---|---|---|---|
| S1 | **Training address**: venue name, street, ZIP | `sacramento.address` | "Sacramento, CA. Training address to be announced." No map, and no local-business listing for search engines |
| S2 | **Class days and times** (same shape as item 1 below) | `sacramento.schedule` | "Class days and times are being confirmed"; the form asks when they're free |
| S3 | **Who teaches in Sacramento**: names, ranks, a bio and photo each | `sacramento.head`, `sacramento.instructorSlugs`, `content/instructors/` | "Who teaches in Sacramento will be announced with the schedule" |
| S4 | **The inbox for Sacramento signups** (O.P.'s address) | `SACRAMENTO_LEADS_EMAIL` in Vercel | Sacramento signups are saved under Sacramento in `/admin` and emailed to nobody. They are never sent to the Stockton inbox |
| S5 | **A public phone and email for Sacramento**, if there should be any | `sacramento.phone`, `sacramento.publicEmail` | "Use the message form for now" |
| S6 | **Kids in Sacramento?** yes/no, minimum age, own classes or mixed | `sacramento.kidsProgram` | Kids block hidden |
| S7 | **Anything different about a first class in Sacramento** (parking, which door, what to bring) | `src/lib/data/first-class.ts` | The same five answers as Stockton: four in the dojo's words, one unconfirmed and hidden on the live site |
| S8 | **Sacramento photos** | `public/images/` | Home-school photos, captioned "Photographed at the home school in Stockton" |
| S9 | **Map pin** (latitude, longitude) for both addresses | `geo` on each location | Left out of the search listing |
| S10 | **Confirm the intro class is free** in Sacramento, and whether Stockton's is | `introClassFree` on each location | Sacramento says "free intro class" (as briefed); Stockton says "trial class" with no price |
| S11 | **Confirm how O.P. is named**: one line beside the Sacramento form and one on the contact page say "O.P. Scurrah handles enrollment for Sacramento" | `sacramento.enrollmentContact` (set to `null` to remove the name everywhere) | Shown as written |

## Tonight, if you can

| # | Send me | Shape | Until then |
|---|---|---|---|
| 1 | **Stockton class schedule** | One line per class: day · start–end · class name · who it's for · instructor · open to first-timers? | `/train` says "being confirmed"; booking asks "when are you free?" |
| 2 | **Do you teach kids?** | Yes/no, minimum age, own classes or mixed with adults | Kids block hidden everywhere |
| 3 | **First-class answers** | Confirm or correct the five on `/train` (uniform? loaner sticks? sparring on day one?) | Shown with a "to confirm" badge in previews, hidden on the live site |

## Content

| # | Send me | Where it goes | Until then |
|---|---|---|---|
| 4 | **Real lesson outlines** for each course (unit and lesson titles), who teaches each, the Arnis course's level | `src/lib/data/modules.ts` | Sample outlines, hidden on the live site |
| 4a | **The questions students really ask** (age limits, kids, what gear to buy, how often to train) with your answers; and a yes or a correction on the one first-class answer still unconfirmed ("What do I wear?"; the other four are now in your words) | `src/lib/data/faq.ts`, `src/lib/data/first-class.ts` | `/faq` answers only what the site already knows; the first-class answers are samples, hidden on the live site |
| 4b | **Taekwondo and Kenpo, in your words**: a few sentences on each as you teach it, who teaches it, a photo of each being taught, and whether there will be an online course (title, level, price) | `src/lib/data/arts.ts`, `src/lib/data/modules.ts` | Each has a page, a Stockton class page and an Academy row that says "course being prepared". The text is one general sentence on the art plus the line about Grandmaster Torres's background; the photos are general dojo photos |
| 4c | **Does Sacramento teach Taekwondo and Kenpo?** and confirm T.E.K. stands for Taekwondo, Esgrima, Kenpo | `src/lib/data/locations.ts`, `src/lib/data/arts.ts` | Sacramento names only Esgrima (with Kali and Arnis). The site says the dojo teaches the three arts and does not spell out the initials |
| 4d | **The United States Eskrima Kali Arnis Federation (USEKAF)**: its website, a sentence or two on what it does, since when Grandmaster Torres has been president, and how New Dragons Rising stands to it (member school? founding school?) | `src/lib/data/federation.ts` | The seal and one fact, that Grandmaster Torres is its president, on the homepage, the association page, the lineage archive and his profile. The founding year (2024) is read off the seal |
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
| 14a | **3D models of the real gear.** The homepage's turning sticks and blade are illustrations shaped in code, not your products. To put a turn-it-yourself view on shop product pages I need a model of each actual item: either a `.glb` file, or 20–30 photos of each item taken all the way round on a plain background | `src/components/three/weapons-scene.tsx` | Homepage only, as an illustration; product pages keep their photos |
| 15 | **A vector logo** (SVG/AI/EPS) from Jordan Corralejo. The crest on the site is cut from the 1080 px JPEG on the old site; it's clean at screen sizes but won't hold up on a banner or embroidery, and auto-tracing artwork this detailed isn't clean | `public/brand/` | Raster crest |

## To film

| # | What | Spec |
|---|---|---|
| 16 | **Hero loop** | ~10 s, landscape, no sound needed, slow movement, under 4 MB → `public/media/hero-loop.mp4` |
| 17 | **The free unit** of Esgrima Basics | These are the lessons a stranger sees first |
| 18 | The rest of each course; one lineage interview with GM Torres | Upload to Mux; put each playback id on its lesson |
| 18a | **A still per course and per lesson** for the Academy's posters and lesson cards | One upright (2:3) and one wide (16:9) per course; one wide per lesson. Until then the Academy uses dojo photos (`poster` / `backdrop` in `src/lib/data/modules.ts`) and repeats them across a course's lessons |

## Accounts (I can't create these for you)

Vercel, a Postgres database, Resend, Stripe, Mux. Steps and what to copy
where are in [`DEPLOY.md`](DEPLOY.md).

## Before launch

- **Attorney review** of all six legal pages; the Liability Waiver must
  not collect a signature until reviewed. The banners stay until then.
- One real test of each integration: a purchase, an email, a lesson play.
