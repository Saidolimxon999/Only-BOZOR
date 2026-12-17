create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,full_name text,username text unique,created_at timestamptz not null default now());
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select using(auth.uid()=id);
create policy "insert own profile" on public.profiles for insert with check(auth.uid()=id);
create policy "update own profile" on public.profiles for update using(auth.uid()=id) with check(auth.uid()=id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$ begin insert into public.profiles(id,full_name,username) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),nullif(new.raw_user_meta_data->>'username','')) on conflict(id) do nothing; return new; exception when unique_violation then insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name','')) on conflict(id) do nothing; return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();