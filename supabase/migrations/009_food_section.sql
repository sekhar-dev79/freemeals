-- Food section: listing type, repeating schedules, "last verified" dates and private contacts.
--
-- This migration only adds things. No listing is removed or rewritten, and the previous
-- version of the site keeps working after it has run, so it is safe to run before deploying.

alter table public.meals add column if not exists kind text
  check (kind in ('annadhanam','community_kitchen','distribution','other'));
-- Days the meal repeats on: 0 = Sunday … 6 = Saturday. Null means a single date.
alter table public.meals add column if not exists days_of_week smallint[]
  check (days_of_week is null or (cardinality(days_of_week) between 1 and 7 and days_of_week <@ array[0,1,2,3,4,5,6]::smallint[]));
alter table public.meals add column if not exists last_verified_at timestamptz;

-- The original category column stays as it was; kind is derived from it.
create or replace function public.meal_kind_for(category public.meal_category)
returns text language sql immutable set search_path = public as $$
  select case category::text
    when 'vinayaka_chavithi' then 'annadhanam'
    when 'temple_annadhanam' then 'annadhanam'
    when 'community_meal' then 'community_kitchen'
    when 'ngo_distribution' then 'distribution'
    when 'charity_meal' then 'distribution'
    else 'other'
  end;
$$;

update public.meals set
  kind = coalesce(kind, public.meal_kind_for(category)),
  -- Only listings an admin approved get a date. Anything else shows as "Not recently verified".
  last_verified_at = coalesce(last_verified_at, approved_at)
where kind is null or (last_verified_at is null and approved_at is not null);

create index if not exists meals_kind_idx on public.meals(kind);

-- Organiser contacts live in their own table so a public read of a listing can never include them.
create table if not exists public.meal_contacts (
  meal_id uuid primary key references public.meals(id) on delete cascade,
  contact text not null check (char_length(contact) between 5 and 200),
  show_publicly boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.meal_contacts enable row level security;
create policy "Admins manage contacts" on public.meal_contacts for all to authenticated
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Anyone can read contacts the organiser made public" on public.meal_contacts for select
  using (show_publicly and exists (select 1 from public.meals m where m.id = meal_id and m.status = 'approved'));

insert into public.meal_contacts(meal_id, contact)
  select id, left(trim(contact_phone), 200) from public.meals
  where char_length(trim(contact_phone)) >= 5
  on conflict (meal_id) do nothing;

-- Approving a listing also counts as verifying it.
create or replace function public.record_meal_approval()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_by := auth.uid();
    new.approved_by_email := coalesce(auth.jwt()->>'email', 'admin');
    new.approved_at := now();
    new.last_verified_at := now();
  end if;
  return new;
end;
$$;

-- Submissions go through this function, so visitors cannot set the status, verification
-- or approval fields, and the listing and its private contact are saved together.
create or replace function public.submit_meal(
  p_title text, p_kind text, p_organizer_name text, p_description text,
  p_address text, p_city text, p_pincode text,
  p_latitude double precision, p_longitude double precision,
  p_event_date date, p_start_time time, p_end_time time, p_days_of_week smallint[],
  p_contact text, p_contact_public boolean
) returns void language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if p_kind is null then raise exception 'A meal type is required' using errcode = '23514'; end if;
  if char_length(coalesce(p_address,'')) not between 5 and 500
     or char_length(coalesce(p_city,'')) not between 2 and 100
     or char_length(coalesce(p_organizer_name,'')) not between 2 and 140
     or char_length(coalesce(p_description,'')) > 1000 then
    raise exception 'A field is missing or too long' using errcode = '23514';
  end if;
  insert into public.meals(title, category, kind, organizer_name, description, address, city, pincode,
      latitude, longitude, event_date, start_time, end_time, days_of_week, status, source_type, is_verified)
    values (p_title, 'other', p_kind, p_organizer_name, nullif(p_description,''), p_address, p_city, nullif(p_pincode,''),
      p_latitude, p_longitude, p_event_date, p_start_time, p_end_time, p_days_of_week, 'pending', 'community', false)
    returning id into new_id;
  insert into public.meal_contacts(meal_id, contact, show_publicly)
    values (new_id, p_contact, coalesce(p_contact_public, false));
end;
$$;
revoke all on function public.submit_meal(text,text,text,text,text,text,text,double precision,double precision,date,time,time,smallint[],text,boolean) from public;
grant execute on function public.submit_meal(text,text,text,text,text,text,text,double precision,double precision,date,time,time,smallint[],text,boolean) to anon, authenticated;
