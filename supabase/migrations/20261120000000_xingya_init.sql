-- 星芽学园 schema: profiles, goals, cards + private avatars bucket.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  avatar_url text,
  name text not null check (char_length(name) between 1 and 12),
  age int check (age between 6 and 14),
  grade int check (grade between 3 and 6),
  strong_subjects text[] not null default '{}',
  weak_subjects text[] not null default '{}',
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "own profile delete" on public.profiles for delete to authenticated using (auth.uid() = id);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  target_level text not null,
  milestone text,
  status text not null default 'active' check (status in ('active','achieved')),
  achieved_at timestamptz,
  created_at timestamptz not null default now(),
  check ((status = 'achieved') = (achieved_at is not null))
);
grant select, insert, update, delete on public.goals to authenticated;
grant all on public.goals to service_role;
alter table public.goals enable row level security;
create policy "own goals select" on public.goals for select to authenticated using (auth.uid() = profile_id);
create policy "own goals insert" on public.goals for insert to authenticated with check (auth.uid() = profile_id);
create policy "own goals update" on public.goals for update to authenticated using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
create policy "own goals delete" on public.goals for delete to authenticated using (auth.uid() = profile_id);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  grade int not null check (grade between 3 and 6),
  prompt_text text not null,          -- blanks marked as {{1}}, {{2}} ...
  blanks jsonb not null default '[]', -- e.g. [{"n":1,"hint":"数字"}]
  answer_key jsonb not null,          -- e.g. {"1":"2","2":["apple","apples"]}
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);
-- Read-only for clients; only reviewed rows visible. No insert/update/delete grants or policies.
grant select on public.cards to anon, authenticated;
grant all on public.cards to service_role;
alter table public.cards enable row level security;
create policy "reviewed cards readable" on public.cards for select to anon, authenticated using (reviewed = true);

-- Private avatars bucket: 2MB, common image types.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "avatar own read" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
