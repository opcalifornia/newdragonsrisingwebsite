-- New Dragons Rising — initial schema.
-- Applied by `npm run db:migrate` (Postgres) or automatically by the
-- embedded dev database. Never edit a migration that has shipped; add a
-- new numbered file instead.

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null,
  password_hash text not null,
  role          text not null default 'student'
                check (role in ('student', 'instructor', 'admin')),
  created_at    timestamptz not null default now()
);
create unique index if not exists users_email_lower_idx on users (lower(email));

create table if not exists enrollments (
  user_id              uuid not null references users (id) on delete cascade,
  module_slug          text not null,
  enrolled_at          timestamptz not null default now(),
  completed_lesson_ids text[] not null default '{}',
  completed_at         timestamptz,
  primary key (user_id, module_slug)
);

create table if not exists orders (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references users (id) on delete set null,
  stripe_session_id text not null unique,
  items             jsonb not null,
  total_usd         numeric(10, 2) not null,
  created_at        timestamptz not null default now()
);
create index if not exists orders_user_idx on orders (user_id, created_at desc);

-- All-access membership, kept in step with Stripe by the webhook.
create table if not exists subscriptions (
  user_id                uuid primary key references users (id) on delete cascade,
  stripe_subscription_id text unique,
  plan                   text not null check (plan in ('monthly', 'paid-in-full')),
  status                 text not null,
  current_period_end     timestamptz,
  updated_at             timestamptz not null default now()
);

-- Every form on the site lands here, whether or not email is connected.
create table if not exists leads (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null,
  name       text,
  email      text,
  phone      text,
  payload    jsonb not null default '{}',
  status     text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists leads_kind_idx on leads (kind, created_at desc);

-- The free email challenge: one row per subscriber, advanced by the cron route.
create table if not exists challenge_subscribers (
  email           text primary key,
  name            text,
  token           uuid not null default gen_random_uuid(),
  started_at      timestamptz not null default now(),
  last_day_sent   integer not null default 0,
  last_sent_at    timestamptz,
  unsubscribed_at timestamptz
);

create table if not exists rank_tests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references users (id) on delete cascade,
  module_slug    text not null,
  mode           text not null check (mode in ('video', 'in-person')),
  video_url      text,
  notes          text,
  status         text not null default 'submitted'
                 check (status in ('submitted', 'passed', 'needs-work')),
  reviewer_notes text,
  created_at     timestamptz not null default now(),
  reviewed_at    timestamptz
);
create index if not exists rank_tests_user_idx on rank_tests (user_id, created_at desc);
