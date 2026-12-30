-- LLP: allow signed-in users to use their own rows.
-- Row Level Security (in 0001) still limits each user to their own data.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profile_items to authenticated;
grant select, insert, update, delete on public.chat_messages to authenticated;
