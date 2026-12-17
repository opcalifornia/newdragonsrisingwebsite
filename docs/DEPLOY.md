# Going live

Nothing here has been done for you: no accounts created, nothing
deployed, DNS untouched. In order:

## 1. Database (10 min)

Create a Postgres database — [Neon](https://neon.tech) is free to start.
Copy its connection string; that is `DATABASE_URL`.

## 2. Vercel (10 min)

1. vercel.com/new → import `opcalifornia/newdragonsrisingwebsite`.
2. Production branch: `evolve/vast` (or merge it to `main` first).
3. Environment variables — at minimum:
   `DATABASE_URL`, `SESSION_SECRET` (`openssl rand -base64 32`),
   `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET` (any long random string).
4. Deploy.

Then, once, from your own machine with the same `DATABASE_URL`:

```bash
npm run db:migrate
SEED_ADMIN_EMAIL=you@… SEED_ADMIN_PASSWORD='a long passphrase' npm run db:seed
```

Sign in with those and open `/admin`. It shows what is still missing.

Run `npm run db:migrate` again whenever a deploy adds a file to
`db/migrations/` (`/admin` lists any that are pending). The Sacramento
location added `0002_lead_location.sql`; until it is applied, new leads
are emailed but not saved.

## 3. Email — Resend (15 min + DNS wait)

Create an account, add the domain `newdragonsrising.com`, add the DNS
records it shows you, wait for "verified". Set `RESEND_API_KEY` and
`RESEND_FROM_EMAIL` (e.g. `hello@newdragonsrising.com`) in Vercel and
redeploy. Submit the form on `/trial` with your own address to test.

Also set `SACRAMENTO_LEADS_EMAIL` to the address Sacramento signups
should go to (O.P.). Sacramento requests are emailed there and nowhere
else; with it unset they are only saved under Sacramento in `/admin`.
Test it with the form on `/sacramento`.

## 4. Payments — Stripe (20 min)

1. Set `STRIPE_SECRET_KEY` (use the **test** key first).
2. Developers → Webhooks → add endpoint
   `https://<your-domain>/api/webhooks/stripe` with events
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`. Copy its signing secret to
   `STRIPE_WEBHOOK_SECRET`.
3. Buy a course with card `4242 4242 4242 4242`; confirm it appears under
   Enrollments in `/admin`.
4. For monthly all-access: create a recurring Price, put its id in
   `STRIPE_PRICE_ALL_ACCESS_MONTHLY`, and set the price in
   `src/lib/data/academy.ts`.
5. Swap in the live keys.

## 5. Video — Mux

Create a signing key (Settings → Signing Keys); set `MUX_SIGNING_KEY_ID`
and `MUX_SIGNING_PRIVATE_KEY`. Upload each lesson with the **signed**
playback policy and put its playback id on the lesson in
`src/lib/data/modules.ts`.

## 6. Point the domain

Do this last, after the site is right on its `*.vercel.app` address.

1. Vercel → Project → Settings → Domains → add `newdragonsrising.com` and
   `www.newdragonsrising.com`. It shows the records to set.
2. Wherever the domain is registered (if it was bought through Wix: Wix →
   Domains → Manage DNS, or transfer it out), replace the A / CNAME
   records with Vercel's.
3. Old Wix links keep working: every old URL redirects (see
   `next.config.ts`).
4. Cancel the Wix site plan only after the new site has been answering on
   the domain for a few days. Keep the domain registration itself.

## Before you call it launched

The attorney has reviewed the legal pages; `/admin` shows no missing
required variables and Postgres connected; the "still needed" list is
down to things you've chosen to leave for later.
