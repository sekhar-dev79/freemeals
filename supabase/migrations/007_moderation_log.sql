create table if not exists public.meal_moderation_log (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid,
  meal_title text not null,
  action text not null check (action in ('approved','rejected','deleted')),
  admin_id uuid references auth.users(id) on delete set null,
  admin_email text not null default 'admin',
  created_at timestamptz not null default now()
);
create index if not exists meal_moderation_log_meal_idx on public.meal_moderation_log(meal_id,created_at desc);
alter table public.meal_moderation_log enable row level security;
create policy "Admins read moderation logs" on public.meal_moderation_log for select to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');

create or replace function public.log_meal_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
declare action_name text;
declare meal_record record;
begin
  meal_record := case when tg_op = 'DELETE' then old else new end;
  if tg_op = 'DELETE' then
    action_name := 'deleted';
  elsif new.status = 'approved' and old.status is distinct from 'approved' then
    action_name := 'approved';
  elsif new.status = 'rejected' and old.status is distinct from 'rejected' then
    action_name := 'rejected';
  else
    return coalesce(new,old);
  end if;
  insert into public.meal_moderation_log(meal_id,meal_title,action,admin_id,admin_email)
  values (meal_record.id,meal_record.title,action_name,auth.uid(),coalesce(auth.jwt()->>'email','admin'));
  return coalesce(new,old);
end;
$$;
drop trigger if exists meals_moderation_log on public.meals;
create trigger meals_moderation_log after update or delete on public.meals for each row execute function public.log_meal_moderation();
