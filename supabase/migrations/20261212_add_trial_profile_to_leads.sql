-- Trial application (demo page): structured data for creating the business
-- profile — first/last name, services (name, price, duration) and weekly hours.
-- A readable copy of services and hours is also stored in `comment`.
alter table leads add column if not exists profile jsonb;
