-- Bot registration: one more question, the work setup (solo | studio | owner).
alter table public.gift_bot_sessions add column if not exists work_setup text;
alter table public.gift_bot_sessions drop constraint if exists gift_bot_sessions_step_check;
alter table public.gift_bot_sessions add constraint gift_bot_sessions_step_check
  check (step in ('occupation', 'occupation_other', 'work_setup', 'country', 'phone', 'done', 'blocked'));
