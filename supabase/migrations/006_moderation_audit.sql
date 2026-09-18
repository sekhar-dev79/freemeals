alter table public.meals add column if not exists approved_by uuid references auth.users(id) on delete set null;
alter table public.meals add column if not exists approved_by_email text;
alter table public.meals add column if not exists approved_at timestamptz;
create index if not exists meals_approved_by_idx on public.meals(approved_by);

create or replace function public.record_meal_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    new.approved_by := auth.uid();
    new.approved_by_email := coalesce(auth.jwt()->>'email', 'admin');
    new.approved_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists meals_record_approval on public.meals;
create trigger meals_record_approval
before update on public.meals
for each row execute function public.record_meal_approval();
