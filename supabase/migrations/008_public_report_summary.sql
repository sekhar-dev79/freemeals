create or replace function public.get_public_meal_report_summary(target_meal_id uuid)
returns table(reason text, report_count bigint)
language sql
security definer
set search_path = public
as $$
  select r.reason, count(*) as report_count
  from public.meal_reports r
  join public.meals m on m.id = r.meal_id
  where r.meal_id = target_meal_id
    and m.status = 'approved'
    and r.status in ('pending','reviewed','resolved')
  group by r.reason
  order by report_count desc, r.reason;
$$;
grant execute on function public.get_public_meal_report_summary(uuid) to anon, authenticated;
