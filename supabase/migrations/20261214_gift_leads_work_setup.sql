-- /gift form: "Перманент" and free text for "Інше", work setup, clients now required (checked in the API).
alter table public.gift_leads
  add column if not exists occupation_other text,   -- free text when occupation = 'other'
  add column if not exists work_setup text;         -- solo | studio | owner
