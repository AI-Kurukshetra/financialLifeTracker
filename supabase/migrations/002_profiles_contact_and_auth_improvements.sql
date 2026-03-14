-- Extend profiles with contact fields and improve new-user profile sync.

alter table public.profiles
  add column if not exists email text,
  add column if not exists mobile_number text,
  add column if not exists avatar_url text;

-- Allow users to create their own profile row if it is missing.
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'profiles_insert_own'
  ) then
    create policy "profiles_insert_own"
      on public.profiles
      for insert
      with check (auth.uid() = id);
  end if;
end $$;

-- Backfill profile fields from auth.users for existing accounts.
update public.profiles p
set
  full_name = coalesce(p.full_name, nullif(u.raw_user_meta_data ->> 'full_name', '')),
  email = coalesce(p.email, u.email),
  mobile_number = coalesce(p.mobile_number, nullif(u.raw_user_meta_data ->> 'mobile_number', '')),
  avatar_url = coalesce(p.avatar_url, nullif(u.raw_user_meta_data ->> 'avatar_url', '')),
  updated_at = now()
from auth.users u
where p.id = u.id;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, email, mobile_number, avatar_url)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    nullif(new.raw_user_meta_data ->> 'mobile_number', ''),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do update
    set
      full_name = coalesce(public.profiles.full_name, excluded.full_name),
      email = coalesce(public.profiles.email, excluded.email),
      mobile_number = coalesce(public.profiles.mobile_number, excluded.mobile_number),
      avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
      updated_at = now();

  return new;
end;
$$;
