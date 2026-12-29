-- LLP: Loyal Life Pilot — database schema.
-- Run once in Supabase: SQL Editor → New query → paste → Run.

-- Life profile: one row per question. Sensitive answers are stored only as
-- encrypted text (value_enc) that the phone creates and the server cannot read.
create table if not exists public.profile_items (
  user_id    uuid not null references auth.users(id) on delete cascade,
  item_id    text not null,
  section    text not null,
  status     text not null check (status in ('answered', 'skipped')),
  value      jsonb,          -- plain values (non-sensitive)
  value_enc  text,           -- encrypted values (sensitive), format "v1.<base64>"
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- Advisor chat history. Content is always encrypted on the device.
create table if not exists public.chat_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  content_enc text not null,
  created_at  timestamptz not null default now()
);
create index if not exists chat_messages_user_idx on public.chat_messages (user_id, created_at desc);

-- Row Level Security: every user can only see and change their own rows.
alter table public.profile_items enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "own profile items" on public.profile_items;
create policy "own profile items" on public.profile_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own chat messages" on public.chat_messages;
create policy "own chat messages" on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Keep updated_at fresh automatically.
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profile_items_touch on public.profile_items;
create trigger profile_items_touch before update on public.profile_items
  for each row execute function public.touch_updated_at();
