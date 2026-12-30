-- Admin workflow and security.
--
-- Run this together with 009, just before deploying the new version of the site. The old
-- version stops working once this has run, because it reads columns that become private here.
-- No listing, report or log entry is changed or removed.

-- ---------------------------------------------------------------------------
-- Who is an admin: the role, plus a second step if the account has one set up.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->'app_metadata'->>'role' = 'admin', false)
    and (coalesce(auth.jwt()->>'aal', '') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'));
$$;

drop policy if exists "Admins can read all meals" on public.meals;
drop policy if exists "Admins can update meals" on public.meals;
drop policy if exists "Admins can delete meals" on public.meals;
drop policy if exists "Admins can read reports" on public.meal_reports;
drop policy if exists "Admins can update reports" on public.meal_reports;
drop policy if exists "Admins read moderation logs" on public.meal_moderation_log;
drop policy if exists "Admins manage contacts" on public.meal_contacts;
create policy "Admins can read all meals" on public.meals for select to authenticated using ((select public.is_admin()));
create policy "Admins can update meals" on public.meals for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete meals" on public.meals for delete to authenticated using ((select public.is_admin()));
create policy "Admins can read reports" on public.meal_reports for select to authenticated using ((select public.is_admin()));
create policy "Admins can update reports" on public.meal_reports for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins read moderation logs" on public.meal_moderation_log for select to authenticated using ((select public.is_admin()));
create policy "Admins manage contacts" on public.meal_contacts for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Visitors: only the public columns, only reviewed listings, and no direct writes.
-- ---------------------------------------------------------------------------
insert into public.meal_contacts(meal_id, contact)
  select id, left(trim(contact_phone), 200) from public.meals
  where char_length(trim(contact_phone)) >= 5
  on conflict (meal_id) do nothing;

drop policy if exists "Anyone can read approved meals" on public.meals;
-- Closed listings ('expired') stay readable so an old link can say the meal has stopped.
create policy "Visitors read reviewed meals" on public.meals for select to anon using (status in ('approved','expired'));
revoke all on public.meals from anon;
grant select (id, title, category, kind, description, organizer_name, address, city, pincode, latitude, longitude,
  event_date, start_time, end_time, days_of_week, status, last_verified_at, approved_at, created_at) on public.meals to anon;

drop policy if exists "Anyone can submit pending meals" on public.meals;
drop policy if exists "Anyone can report meals" on public.meal_reports;
revoke all on public.meal_reports from anon;
drop function if exists public.get_public_meal_report_summary(uuid); -- Reports are for admins only.

-- ---------------------------------------------------------------------------
-- Spam limits. The sender is a one-way code made by the site's server, never an IP address,
-- and is deleted after a day.
-- ---------------------------------------------------------------------------
create table if not exists public.form_attempts (
  id bigint generated always as identity primary key,
  form text not null,
  sender text not null,
  meal_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists form_attempts_idx on public.form_attempts(form, created_at, sender);
alter table public.form_attempts enable row level security;
revoke all on public.form_attempts from anon, authenticated;

create or replace function public.count_form_attempt(p_form text, p_sender text, p_meal_id uuid, p_sender_limit int, p_total_limit int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if char_length(coalesce(p_sender,'')) < 16 then raise exception 'A sender is required' using errcode = '23514'; end if;
  perform pg_advisory_xact_lock(hashtext('form:' || p_form)); -- Parallel requests can't slip past the count.
  delete from public.form_attempts where created_at < now() - interval '1 day';
  if (select count(*) from public.form_attempts where form = p_form and sender = p_sender and created_at > now() - interval '1 hour') >= p_sender_limit
     or (select count(*) from public.form_attempts where form = p_form and created_at > now() - interval '1 hour') >= p_total_limit then
    raise exception 'Too many submissions' using errcode = 'PT429';
  end if;
  insert into public.form_attempts(form, sender, meal_id) values (p_form, p_sender, p_meal_id);
end;
$$;

drop function if exists public.submit_meal(text,text,text,text,text,text,text,double precision,double precision,date,time,time,smallint[],text,boolean);
create or replace function public.submit_meal(
  p_title text, p_kind text, p_organizer_name text, p_description text,
  p_address text, p_city text, p_pincode text,
  p_latitude double precision, p_longitude double precision,
  p_event_date date, p_start_time time, p_end_time time, p_days_of_week smallint[],
  p_contact text, p_contact_public boolean, p_sender text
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
  perform public.count_form_attempt('meal', p_sender, new_id, 10, 200);
end;
$$;

create or replace function public.report_meal(p_meal_id uuid, p_reason text, p_description text, p_sender text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_reason is null or p_reason not in ('wrong_location','wrong_time','not_happening','does_not_exist','duplicate','misleading','other')
     or char_length(coalesce(p_description,'')) > 1000 then
    raise exception 'The report is not valid' using errcode = '23514';
  end if;
  if not exists (select 1 from public.meals where id = p_meal_id and status = 'approved') then
    raise exception 'This listing is not public' using errcode = '23503';
  end if;
  -- The same person reporting the same listing again within a day adds nothing new.
  if exists (select 1 from public.form_attempts where form = 'report' and sender = p_sender and meal_id = p_meal_id and created_at > now() - interval '1 day') then
    return;
  end if;
  perform public.count_form_attempt('report', p_sender, p_meal_id, 10, 500);
  insert into public.meal_reports(meal_id, reason, description) values (p_meal_id, p_reason, nullif(trim(p_description),''));
end;
$$;

-- Only the site's server may call these. Supabase grants new functions to everyone by default.
revoke all on function public.count_form_attempt(text,text,uuid,int,int) from public, anon, authenticated;
revoke all on function public.submit_meal(text,text,text,text,text,text,text,double precision,double precision,date,time,time,smallint[],text,boolean,text) from public, anon, authenticated;
revoke all on function public.report_meal(uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_meal(text,text,text,text,text,text,text,double precision,double precision,date,time,time,smallint[],text,boolean,text) to service_role;
grant execute on function public.report_meal(uuid,text,text,text) to service_role;

-- ---------------------------------------------------------------------------
-- Approval and verification details are set here, so nobody can type them in.
-- ---------------------------------------------------------------------------
create or replace function public.record_meal_approval()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- Direct database maintenance.
  new.id := old.id;
  new.created_at := old.created_at;
  new.updated_at := now();
  new.approved_by := old.approved_by;
  new.approved_by_email := old.approved_by_email;
  new.approved_at := old.approved_at;
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_by := auth.uid();
    new.approved_by_email := coalesce(auth.jwt()->>'email', 'admin');
    new.approved_at := now();
    new.last_verified_at := now();
  elsif new.last_verified_at is distinct from old.last_verified_at then
    new.last_verified_at := now();
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- A log of everything an admin does. Written by the database; nobody can edit it from the site.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  meal_id uuid,
  meal_title text,
  changes jsonb,
  admin_id uuid,
  admin_email text not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_log_created_idx on public.admin_audit_log(created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
create policy "Admins read the log" on public.admin_audit_log for select to authenticated using ((select public.is_admin()));

-- Carry the earlier log over. The original table stays as it is.
insert into public.admin_audit_log(id, action, meal_id, meal_title, admin_id, admin_email, created_at)
  select id, 'listing_' || action, meal_id, meal_title, admin_id, admin_email, created_at from public.meal_moderation_log
  on conflict (id) do nothing;
drop trigger if exists meals_moderation_log on public.meals;

create or replace function public.write_audit_log(p_action text, p_meal_id uuid, p_title text, p_changes jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.admin_audit_log(action, meal_id, meal_title, changes, admin_id, admin_email)
  values (p_action, p_meal_id, p_title, p_changes, auth.uid(), coalesce(auth.jwt()->>'email', 'Direct database change'));
$$;
revoke all on function public.write_audit_log(text,uuid,text,jsonb) from public, anon, authenticated;

create or replace function public.log_meal_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare diff jsonb; what text;
begin
  if tg_op = 'DELETE' then
    -- Keeps a copy of the listing, without the phone number, in case it was a mistake.
    perform public.write_audit_log('listing_deleted', old.id, old.title, jsonb_build_object('listing', to_jsonb(old) - 'contact_phone'));
    return null;
  end if;
  select jsonb_object_agg(n.key, jsonb_build_object('from', o.value, 'to', n.value)) into diff
    from jsonb_each(to_jsonb(new)) n join jsonb_each(to_jsonb(old)) o on o.key = n.key
    where n.value is distinct from o.value
      and n.key not in ('status','updated_at','approved_by','approved_by_email','approved_at','last_verified_at','contact_phone');
  what := case
    when new.status is distinct from old.status then case new.status::text
      when 'approved' then case when old.status = 'expired' then 'listing_reopened' else 'listing_approved' end
      when 'rejected' then 'listing_rejected'
      when 'expired' then 'listing_closed'
      else 'listing_returned_to_pending' end
    when diff is not null then 'listing_edited'
    when new.last_verified_at is distinct from old.last_verified_at then 'listing_verified'
  end;
  if what is not null then perform public.write_audit_log(what, new.id, new.title, diff); end if;
  return null;
end;
$$;
drop trigger if exists meals_audit_log on public.meals;
create trigger meals_audit_log after update or delete on public.meals for each row execute function public.log_meal_change();

create or replace function public.log_contact_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Skips new submissions, which have no signed-in user. The contact itself is not copied into the log.
  if auth.uid() is null or (tg_op = 'UPDATE' and new is not distinct from old) then return null; end if;
  if tg_op = 'DELETE' and not exists (select 1 from public.meals where id = old.meal_id) then return null; end if;
  perform public.write_audit_log(
    case tg_op when 'DELETE' then 'contact_removed' else 'contact_changed' end,
    coalesce(new.meal_id, old.meal_id), (select title from public.meals where id = coalesce(new.meal_id, old.meal_id)),
    case when tg_op = 'UPDATE' and new.show_publicly is distinct from old.show_publicly
      then jsonb_build_object('show_publicly', jsonb_build_object('from', old.show_publicly, 'to', new.show_publicly)) end);
  return null;
end;
$$;
drop trigger if exists meal_contacts_audit_log on public.meal_contacts;
create trigger meal_contacts_audit_log after insert or update or delete on public.meal_contacts for each row execute function public.log_contact_change();

create or replace function public.log_report_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    perform public.write_audit_log('report_' || case new.status when 'pending' then 'reopened' else new.status end, new.meal_id,
      (select title from public.meals where id = new.meal_id), jsonb_build_object('reason', new.reason));
  end if;
  return null;
end;
$$;
drop trigger if exists meal_reports_audit_log on public.meal_reports;
create trigger meal_reports_audit_log after update on public.meal_reports for each row execute function public.log_report_change();
