-- Registration inside the gift bot (ads → /tg → bot, no site form).
-- Additive: the /gift form keeps working before and after this migration.

-- Bot leads have no email. (unique still holds: nulls do not collide)
alter table public.gift_leads alter column email drop not null;

-- One row per ad click on /tg: Telegram's start parameter is limited to 64
-- characters, so utm_* and fbclid wait here under a short token.
create table if not exists public.gift_clicks (
  token text primary key,
  created_at timestamptz not null default now(),
  attribution jsonb,
  fbc text,
  user_agent text
);
create index if not exists gift_clicks_created on public.gift_clicks (created_at);

-- Registration in progress, one per chat. The lead is created at the last step.
create table if not exists public.gift_bot_sessions (
  chat_id bigint primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  step text not null default 'occupation'
    check (step in ('occupation', 'occupation_other', 'country', 'phone', 'done', 'blocked')),
  occupation text,
  occupation_other text,
  country text check (country in ('cz', 'pl')),
  click_token text,
  start_label text                         -- t.me/<bot>?start=<label> without /tg
);

-- Server only (secret key): no policies on purpose.
alter table public.gift_clicks enable row level security;
alter table public.gift_bot_sessions enable row level security;
