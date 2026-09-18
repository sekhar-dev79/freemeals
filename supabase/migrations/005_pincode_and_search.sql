alter table public.meals add column if not exists pincode text check (pincode is null or pincode ~ '^[1-9][0-9]{5}$');
create index if not exists meals_pincode_idx on public.meals(pincode);
create index if not exists meals_approved_date_idx on public.meals(status,event_date,start_time);
