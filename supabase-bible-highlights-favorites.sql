-- ============================================================
-- Destaques e favoritos da Bíblia (por usuário)
-- Cole este SQL no SQL Editor do Supabase e clique RUN
-- ============================================================

create table if not exists public.bible_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  version text not null check (version in ('nvi','acf','aa')),
  abbrev text not null,
  book_name text not null,
  chapter integer not null,
  verse_number integer not null,
  start_offset integer not null,
  end_offset integer not null,
  selected_text text not null,
  color text not null check (color in ('gold','blue','green','rose')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.bible_highlights enable row level security;

drop trigger if exists set_bible_highlights_updated_at on public.bible_highlights;
create trigger set_bible_highlights_updated_at
before update on public.bible_highlights
for each row execute function public.set_updated_at();

drop policy if exists "Users manage own highlights" on public.bible_highlights;
create policy "Users manage own highlights" on public.bible_highlights
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists bible_highlights_user_idx on public.bible_highlights(user_id);
create index if not exists bible_highlights_lookup_idx
  on public.bible_highlights(user_id, version, abbrev, chapter, verse_number);

-- ------------------------------------------------------------

create table if not exists public.bible_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('verse','chapter')),
  version text not null check (version in ('nvi','acf','aa')),
  abbrev text not null,
  book_name text not null,
  chapter integer not null,
  number integer,
  text_snippet text,
  note text,
  created_at timestamptz not null default now()
);
alter table public.bible_favorites enable row level security;

drop policy if exists "Users manage own favorites" on public.bible_favorites;
create policy "Users manage own favorites" on public.bible_favorites
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists bible_favorites_user_idx on public.bible_favorites(user_id);
