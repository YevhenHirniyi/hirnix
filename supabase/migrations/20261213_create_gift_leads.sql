-- Christmas guide campaign (/gift): leads who asked for the "Різдвяний набір
-- майстра", linked to the Telegram bot by a one-time start token.
-- Only the server (secret / service-role key) writes here; signed-in admins
-- can read. One row per email: a repeated form submit updates the row.

create table if not exists gift_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Form
  email text not null unique,              -- stored lower-case
  first_name text not null,
  country text not null check (country in ('cz', 'pl')),
  occupation text not null,                -- nails | brows | hair | cosmetology | massage | other
  clients_per_month text,                  -- lt15 | 15to50 | gt50 | null (optional field)
  locale text not null default 'uk',
  consent_at timestamptz not null,
  consent_text text not null,              -- exact wording the visitor agreed to

  -- Lifecycle: new → telegram_connected; unsubscribed stops every message.
  status text not null default 'new' check (status in ('new', 'telegram_connected', 'unsubscribed')),

  -- One-time Telegram start token (valid GIFT_TOKEN_DAYS, used once)
  start_token text unique,
  token_expires_at timestamptz,
  token_used_at timestamptz,

  -- Telegram
  telegram_chat_id bigint unique,
  telegram_username text,
  telegram_connected_at timestamptz,
  tracking_method text,                    -- answer to "Як ви зараз ведете облік клієнтів?"

  -- Nurture sequence in the bot (max one message a day)
  drip_step int not null default 0,
  drip_last_sent_at timestamptz,
  drip_stopped_at timestamptz,             -- /stop or the bot was blocked

  -- Email
  email_sent_at timestamptz,
  reminder_sent_at timestamptz,            -- the single "open the bot" reminder
  unsubscribed_at timestamptz,

  -- Attribution: utm_*, fbclid, landing_variant, client time, browser language
  attribution jsonb,
  event_id text,                           -- Meta Lead event id (browser + Conversions API)
  ad_consent boolean not null default false, -- cookie banner accepted: Conversions API allowed
  fbp text,
  fbc text,
  user_agent text,
  ip_hash text                             -- salted SHA-256, for rate limiting only
);

create index if not exists gift_leads_ip_recent on gift_leads (ip_hash, updated_at);
create index if not exists gift_leads_status on gift_leads (status, created_at);

alter table gift_leads enable row level security;

drop policy if exists "Admin read gift leads" on gift_leads;
create policy "Admin read gift leads" on gift_leads
  for select using (auth.role() = 'authenticated');
