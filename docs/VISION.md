# New Dragons Rising — Vision

The goal: turn a school website into **the online home of the Mestizo Method** —
the place a stranger anywhere in the world can go from "what is Esgrima?" to a
ranked student, and the place Stockton walks in the door.

This document is the plan the `evolve/vast` branch builds against. Anything
marked **needs data** is built but hidden until the real fact exists; nothing in
the product invents a schedule, price, rank, testimonial, credential or lineage
claim.

## 1. What the best do, and what we take from each

Studied from their own sites (December 2026). Inosanto and MARS block automated
reads, so those two are from search results and their public page titles.

| Who | What they do that works | What NDR takes |
|---|---|---|
| **Gracie University** | Homepage opens with "What would you like to do?" — an intent router to curriculum, locations, testing, subscription, instructor path, store. "Free Lessons" row on the homepage. Testing has its own nav section (About Testing → Submit Your Tests → Ranks Record). | Intent router on the homepage. Free lessons surfaced, not buried. Rank testing as a first-class section with video submission. A public ranks record **once the client supplies rank names**. |
| **Evolve MMA** | "Book Your Trial Class" appears in the header, mid-page, in the footer and as a sticky bar. | One free-start CTA in the header, hero, every program page and the footer. |
| **Inosanto Academy** | Instructor directory split USA-by-state / worldwide, with a note that entries should be verified with the Academy. | `/schools` directory grouped by state, each entry carrying a "verified by NDR" date. Empty until the first affiliate is confirmed. |
| **MARS Online** | Courses sorted by discipline and by beginning / intermediate / advanced / apprentice. Testing sold per level. A student bundle with priority testing. | Academy path by level, per-test registration, bundles. |
| **Dog Brothers** | "Where do I begin? → Take Step 1". Three named paths. Downloadable courses. Affiliates page. "Host a seminar" as its own ask. | A single "start here" step. Digital downloads in the shop. A host-a-seminar inquiry. |
| **Hayabusa** | Shop by need, not by SKU: finder, buying guide, starter kits, bundles, "shop by recipient". | Shop grouped by need ("starting out", "training at home", "wear the crest"), a starter kit, a size guide, a free-shipping threshold. |
| **Rumble Boxing** | "First Timers" is a top-level nav item. One button: "Book a class". | A first-class guide that answers the nervous questions, and one button. |

## 2. Audiences and their journeys

### Local beginner (Stockton and the Central Valley)
Finds us by searching "escrima classes Stockton" or by word of mouth.
`/classes/escrima-stockton` → `/train` (where, when, what the first class is
like) → books a trial with a calendar invite → shows up → membership.
*Earns:* monthly membership. *Blocked on:* the class schedule and membership
price (**needs data**).

### Kids and parents — only if NDR teaches kids
Parent wants to know: is it safe, what age, when. Same journey as above through
a kids program block on `/train`. Entirely hidden until the client confirms
they teach under-18s, with ages (**needs data**).

### Online student, anywhere
Finds a glossary term, a blog post or a video. → `/academy` → free lessons +
the email challenge → first paid module → bundle or all-access → rank test by
video → certificate → next rank.
*Earns:* modules, bundles, all-access (monthly or paid in full), test fees.

### Instructors and affiliate schools
A school owner or a ranked martial artist wants the curriculum and the name.
`/affiliates` → instructor certification track → application → listed in
`/schools`.
*Earns:* certification fees, affiliate dues (**needs data** for both prices and
requirements).

### Seminar hosts
A school wants GM Torres or a senior instructor for a weekend.
`/seminars` → "Host a seminar" inquiry → event page with registration →
recording sold afterwards.
*Earns:* seminar fees, tickets, recordings.

### Gear buyer
Arrives from a lesson ("you need a stick for this") or a search.
`/shop` by need → starter kit → free-shipping threshold nudges a second item.
*Earns:* product margin, digital products.

## 3. Every way the site earns

1. **Stockton membership** — trial → member.
2. **Academy modules** — one-time purchase per module (three real prices carried
   over from the old site: Esgrima Basics $100, Kali Advanced Techniques $150,
   Arnis Mastery Course $200).
3. **Bundles** — several modules at one price.
4. **All-access** — monthly subscription or paid in full.
5. **Rank testing** — per-test fee, by video submission or in person.
6. **Instructor certification** — a track with its own fee.
7. **Affiliate schools** — application, then dues or licensing.
8. **Seminars** — tickets, hosted events, and recordings afterwards.
9. **Shop** — starter kit, gear, apparel, digital downloads.

Only (2) has real prices today. Every other price is a `null` in a data file
with a TODO; the page hides the buy button and shows an honest "ask us" until
it is set.

## 4. The brand world

- **Palette, sampled from the real crest** (`public/brand/crest.png`): black
  ground, bone white type, NDR red (the crest ring), crest gold (the dragons).
  Red stays an edge-and-light colour. Gold is rarer still: rank, certificates,
  the crest itself.
- **The crest is the centerpiece.** A struck medallion — the real artwork on
  the face, a gold rim, light that moves with the pointer. Real-time 3D on
  capable desktops; a CSS 3D version of the same object on phones, so nobody
  gets a blank hero.
- **Real photography.** The dojo's own photos replace every placeholder panel
  that has a real photo to show. Where a person's portrait isn't confirmed, the
  initials panel stays — we don't guess who is in a picture.
- **A hero ready for film.** Drop `public/media/hero-loop.mp4` (muted, looping,
  ~10 s) and the hero plays it behind the crest; until then it shows a still.
- **Motion** follows the existing rule: clip-path wipes, tilt, parallax — all
  off under `prefers-reduced-motion`.
- **Voice.** Lineage first. The site never says "confidence, discipline, focus"
  the way every other school does; it says where this came from and who
  carried it.

## 5. Product map

| Area | Route | State after this phase |
|---|---|---|
| Home with intent router | `/` | Built |
| Academy (path, free tier, bundles, all-access) | `/academy`, `/academy/[slug]` | Built; bundle and all-access prices **need data** |
| Free start + 5-day email challenge | `/trial` | Built; sends once email + cron are connected |
| Rank testing | `/academy/testing` | Built; rank names and fees **need data** |
| Certificates | `/account/certificates/[slug]` | Built |
| Train in Stockton | `/train` | Built; schedule and kids block **need data** |
| Local search pages | `/classes/[slug]` | Built (Esgrima, Taekwondo, Kenpo in Stockton, plus Kali and Arnis under Esgrima) |
| Affiliate + instructor program | `/affiliates` | Built; requirements and fees **need data** |
| School directory | `/schools` | Built; empty until first affiliate |
| Seminars + recordings | `/seminars` | Built; events are sample data |
| Shop by need, starter kit, size guide | `/shop` | Built; products are sample data |
| Blog, video library, glossary | `/blog`, `/videos`, `/glossary` | Built; real posts, glossary; videos **need data** |
| Lineage archive | `/about/lineage` | Built from sourced facts only |
| Community | `/community` | Built; outside link **needs data** |
| Owner dashboard | `/admin` | Built |
| Postgres, signed video, email, Stripe | — | Coded; each switches on with its env var |

## 6. Roadmap

**Phase 1 — this branch.** Everything in the table above, on real brand assets,
with a production data layer and redirects from the old Wix URLs.

**Phase 2 — connect and fill (needs the client).** Accounts (Vercel, Postgres,
Resend, Stripe, video host), the class schedule, rank names, real products and
prices, testimonials, social links, attorney review of the legal pages. Then
deploy and point the domain.

**Phase 3 — film and publish.** The hero loop. The free lessons and the first
paid module on video. One lineage interview with GM Torres. A video per
glossary term, starting with the twelve strikes.

**Phase 4 — the association.** First instructor certification cohort. First
three affiliate schools in the directory. A seminar with a recording on sale
the week after.

**Phase 5 — compounding.** A lesson every week into all-access. Ranks record
goes public. Translations (Spanish and Tagalog first — the crest carries both
flags' worth of heritage).

## 7. Rules this build follows

- No invented testimonials, student counts, ranks, schedules, prices,
  credentials or lineage facts. Missing data → feature built, section hidden,
  TODO in the data file, item on the client list (`docs/NEEDS-FROM-CLIENT.md`).
- Sample data is labelled as sample and is **not rendered on a production
  deploy** (`src/lib/sample-data.ts`).
- Legal pages keep their attorney-review banners.
- WCAG 2.2 AA; mobile Lighthouse 90+ performance and 100 accessibility on the
  main pages.
