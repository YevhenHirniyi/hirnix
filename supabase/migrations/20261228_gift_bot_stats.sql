-- Bot statistics: what people do after an ad click (/stats in the owner's bot).
-- Safe to run again: nothing is duplicated.

create table if not exists public.gift_bot_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  chat_id bigint,                          -- null after 30 days when there is no lead
  -- start, then the answered step (occupation, work_setup, country), registered;
  -- menu: guide, contact; stop, resume
  event text not null,
  ad text                                  -- label of the ad click, funnel events only
);
create index if not exists gift_bot_events_created on public.gift_bot_events (created_at);
alter table public.gift_bot_events enable row level security;

alter table public.gift_bot_sessions add column if not exists ad text;
-- Automatic visit (ad review), decided once while the user agent is still known.
alter table public.gift_clicks add column if not exists suspect boolean;

-- Ad review opens a link many times within minutes from the same browser. The
-- Instagram / Facebook apps are never suspected: many people share one version.
create or replace function public.gift_click_suspect(p_ua text, p_at timestamptz) returns boolean
language sql stable set search_path = public as $$
  select p_ua is not null and p_ua !~ 'Instagram|FBAN|FBAV|FB_IAB' and (
    select count(*) >= 5 from gift_clicks o
    where o.user_agent = p_ua and o.created_at between p_at - interval '10 minutes' and p_at + interval '10 minutes')
$$;

create or replace function public.gift_stats(p_period text) returns json
language sql stable set search_path = public as $$
  with period as (
    select case p_period
      when 'today' then date_trunc('day', now() at time zone 'Europe/Prague') at time zone 'Europe/Prague'
      when '7d' then now() - interval '7 days'
      else '-infinity'::timestamptz end as since
  ), clicks as (
    select coalesce(attribution->>'utm_content', attribution->>'utm_campaign', attribution->>'utm_source') as ad,
      coalesce(suspect, gift_click_suspect(user_agent, created_at)) as suspect
    from gift_clicks, period where created_at >= since
  ), events as (
    select e.* from gift_bot_events e, period where created_at >= since
  ), ads as (
    select ad, sum(c)::int as clicks, sum(s)::int as started, sum(r)::int as registered from (
      select ad, 1 as c, 0 as s, 0 as r from clicks where not suspect
      union all
      select ad, 0, (event = 'start')::int, (event = 'registered')::int from events where event in ('start', 'registered')
    ) x group by ad order by 4 desc, 3 desc, 2 desc limit 10
  ), wanted as (
    select l.first_name, l.telegram_username, l.attribution->>'phone' as phone, max(e.created_at) as at
    from events e join gift_leads l on l.telegram_chat_id = e.chat_id
    where e.event = 'contact' group by l.id order by at desc limit 10
  )
  select json_build_object(
    'clicks', (select count(*) from clicks where not suspect),
    'suspect', (select count(*) from clicks where suspect),
    'events', (select coalesce(json_object_agg(event, json_build_object('n', n, 'people', people)), '{}'::json)
               from (select event, count(*) n, count(distinct chat_id) people from events group by event) x),
    'site_leads', (select count(*) from gift_leads, period where created_at >= since and coalesce(attribution->>'channel', '') <> 'bot'),
    'ads', (select coalesce(json_agg(ads), '[]'::json) from ads),
    'wanted', (select coalesce(json_agg(wanted), '[]'::json) from wanted)
  )
$$;

-- Daily (app/api/gift/cron): after 30 days only anonymous counts remain.
create or replace function public.gift_cleanup() returns void
language sql set search_path = public as $$
  update gift_clicks set suspect = gift_click_suspect(user_agent, created_at)
    where suspect is null and created_at < now() - interval '1 hour';
  update gift_clicks set fbc = null, user_agent = null, attribution = attribution - 'fbclid'
    where created_at < now() - interval '30 days' and (fbc is not null or user_agent is not null or attribution ? 'fbclid');
  delete from gift_bot_sessions where updated_at < now() - interval '30 days' and step <> 'blocked';
  update gift_bot_events e set chat_id = null
    where created_at < now() - interval '30 days' and chat_id is not null
      and not exists (select 1 from gift_leads l where l.telegram_chat_id = e.chat_id);
$$;

revoke execute on function public.gift_click_suspect(text, timestamptz), public.gift_stats(text), public.gift_cleanup()
  from public, anon, authenticated;
grant execute on function public.gift_click_suspect(text, timestamptz), public.gift_stats(text), public.gift_cleanup()
  to service_role;

-- Registrations made before the events were recorded.
update public.gift_bot_sessions s
  set ad = coalesce(c.attribution->>'utm_content', c.attribution->>'utm_campaign', c.attribution->>'utm_source')
  from public.gift_clicks c where c.token = s.click_token and s.ad is null;
update public.gift_bot_sessions set ad = start_label where ad is null and start_label is not null;
insert into public.gift_bot_events (created_at, chat_id, event, ad)
select case when v.event = 'start' then s.created_at else s.updated_at end, s.chat_id, v.event, s.ad
from public.gift_bot_sessions s
cross join lateral (values
  ('start', true), ('occupation', s.step not in ('occupation', 'occupation_other')),
  ('work_setup', s.work_setup is not null or s.step = 'done'), ('country', s.country is not null), ('registered', s.step = 'done')
) as v(event, reached)
where v.reached and not exists (
  select 1 from public.gift_bot_events e where e.chat_id = s.chat_id and e.event = v.event);
