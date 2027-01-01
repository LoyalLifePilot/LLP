-- Agent inbox, phone notification device list, and app update notices.
-- Every table has row level security, so each person only sees their own rows,
-- except app_releases, which all signed-in users may read.

create extension if not exists pg_net;

create table if not exists public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sender text not null check (sender in ('coder','app')),
  kind text not null default 'info' check (kind in ('info','question','blocker','done')),
  needs_owner boolean not null default false,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.push_devices (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expo_token text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.app_releases (
  version text primary key,
  released_at timestamptz not null default now(),
  apk_page text not null,
  notes text
);

alter table public.agent_messages enable row level security;
alter table public.push_devices enable row level security;
alter table public.app_releases enable row level security;

drop policy if exists agent_messages_own on public.agent_messages;
create policy agent_messages_own on public.agent_messages for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists push_devices_own on public.push_devices;
create policy push_devices_own on public.push_devices for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists app_releases_read on public.app_releases;
create policy app_releases_read on public.app_releases for select
  to authenticated using (true);

grant usage on schema public to authenticated;
grant select, insert, update on public.agent_messages to authenticated;
grant select, insert, update, delete on public.push_devices to authenticated;
grant select on public.app_releases to authenticated;

create or replace function public.notify_owner() returns trigger
language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if new.sender <> 'coder' then return new; end if;
  select expo_token into tok from public.push_devices where user_id = new.user_id;
  if tok is null then return new; end if;
  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    headers := '{"Content-Type":"application/json","Accept":"application/json"}'::jsonb,
    body := jsonb_build_object(
      'to', tok,
      'title', case when new.needs_owner then 'LLP needs you' else 'LLP update' end,
      'body', left(new.body, 200),
      'sound', 'default',
      'priority', 'high',
      'data', jsonb_build_object('messageId', new.id)
    )
  );
  return new;
end $$;

drop trigger if exists agent_messages_notify on public.agent_messages;
create trigger agent_messages_notify after insert on public.agent_messages
  for each row execute function public.notify_owner();
