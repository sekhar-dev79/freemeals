create policy "Admins can read all meals" on public.meals for select to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins can update meals" on public.meals for update to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins can delete meals" on public.meals for delete to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins can read reports" on public.meal_reports for select to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "Admins can update reports" on public.meal_reports for update to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin') with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
