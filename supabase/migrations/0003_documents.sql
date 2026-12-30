-- LLP Phase 2: saved CV and LinkedIn drafts. Content is encrypted on the device
-- before upload, so the database only stores ciphertext.
create table if not exists public.documents (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cv', 'linkedin')),
  content_enc text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);

alter table public.documents enable row level security;

drop policy if exists "documents_own" on public.documents;
create policy "documents_own" on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
