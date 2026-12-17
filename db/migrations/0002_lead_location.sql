-- Which training location a lead belongs to ('stockton', 'sacramento'), so
-- each city's signups reach that city's contact. NULL means the lead is
-- not tied to a place (online free lessons, affiliates, seminars).
alter table leads add column if not exists location text;
create index if not exists leads_location_idx on leads (location, created_at desc);

-- Before Sacramento existed every in-person request was for Stockton.
update leads set location = 'stockton' where location is null and kind in ('trial-class', 'booking');
