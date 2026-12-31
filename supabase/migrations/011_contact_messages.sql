-- Messages from the contact form. Run after 010.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in ('meal','tool','privacy','other')),
  message text not null check (char_length(message) between 10 and 3000),
  -- Only if the sender wants an answer.
  reply_to text check (char_length(reply_to) between 5 and 200),
  status text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_idx on public.contact_messages(status, created_at desc);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;
create policy "Admins manage messages" on public.contact_messages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create or replace function public.send_contact_message(p_topic text, p_message text, p_reply_to text, p_sender text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.contact_messages(topic, message, reply_to) values (p_topic, p_message, nullif(trim(p_reply_to), ''));
  perform public.count_form_attempt('contact', p_sender, null, 5, 200);
end;
$$;
revoke all on function public.send_contact_message(text,text,text,text) from public, anon, authenticated;
grant execute on function public.send_contact_message(text,text,text,text) to service_role;

create or replace function public.log_message_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- The message itself is not copied into the log.
  if tg_op = 'DELETE' then perform public.write_audit_log('message_deleted', null, null, null);
  elsif new.status is distinct from old.status then
    perform public.write_audit_log(case new.status when 'done' then 'message_marked_done' else 'message_reopened' end, null, null, null);
  end if;
  return null;
end;
$$;
drop trigger if exists contact_messages_audit_log on public.contact_messages;
create trigger contact_messages_audit_log after update or delete on public.contact_messages for each row execute function public.log_message_change();
