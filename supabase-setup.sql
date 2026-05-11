-- ============================================================
-- CMS Igreja Vida Nova - Setup completo
-- Cole este SQL inteiro no SQL Editor do Supabase e clique RUN
-- ============================================================

-- 1) ENUM de roles
do $$ begin
  create type public.app_role as enum ('admin', 'user');
exception when duplicate_object then null; end $$;

-- 2) Tabela de profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;

-- 3) Tabela de user_roles
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

-- 4) Função has_role (security definer, evita recursão em RLS)
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

-- 5) Trigger para auto-criar profile no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 6) Tabela daily_words (palavra do dia)
create table if not exists public.daily_words (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  reference text,
  image_url text,
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.daily_words enable row level security;

-- 7) Tabela gallery_images
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text,
  alt text,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.gallery_images enable row level security;

-- 8) Tabela site_content (textos editáveis por seção)
create table if not exists public.site_content (
  section text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

-- 9) Tabela posts (postagens / eventos)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  image_url text,
  type text not null default 'post', -- 'post' ou 'event'
  event_date timestamptz,
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;

-- 10) Função updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists trg_daily_words_updated on public.daily_words;
create trigger trg_daily_words_updated before update on public.daily_words
for each row execute function public.set_updated_at();

drop trigger if exists trg_site_content_updated on public.site_content;
create trigger trg_site_content_updated before update on public.site_content
for each row execute function public.set_updated_at();

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- profiles
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
for select using (auth.uid() = id or public.has_role(auth.uid(),'admin'));

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
for update using (auth.uid() = id);

-- user_roles
drop policy if exists "Users can view own roles" on public.user_roles;
create policy "Users can view own roles" on public.user_roles
for select using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

drop policy if exists "Admins manage roles" on public.user_roles;
create policy "Admins manage roles" on public.user_roles
for all using (public.has_role(auth.uid(),'admin'));

-- daily_words
drop policy if exists "Public read published daily_words" on public.daily_words;
create policy "Public read published daily_words" on public.daily_words
for select using (published = true or public.has_role(auth.uid(),'admin'));

drop policy if exists "Admins manage daily_words" on public.daily_words;
create policy "Admins manage daily_words" on public.daily_words
for all using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

-- gallery_images
drop policy if exists "Public read gallery" on public.gallery_images;
create policy "Public read gallery" on public.gallery_images
for select using (true);

drop policy if exists "Admins manage gallery" on public.gallery_images;
create policy "Admins manage gallery" on public.gallery_images
for all using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

-- site_content
drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content" on public.site_content
for select using (true);

drop policy if exists "Admins manage site_content" on public.site_content;
create policy "Admins manage site_content" on public.site_content
for all using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

-- posts
drop policy if exists "Public read published posts" on public.posts;
create policy "Public read published posts" on public.posts
for select using (published = true or public.has_role(auth.uid(),'admin'));

drop policy if exists "Admins manage posts" on public.posts;
create policy "Admins manage posts" on public.posts
for all using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
insert into storage.buckets (id, name, public) values
  ('gallery','gallery',true),
  ('daily-words','daily-words',true),
  ('posts','posts',true)
on conflict (id) do nothing;

-- Storage policies (leitura pública, escrita só admin)
drop policy if exists "Public read storage" on storage.objects;
create policy "Public read storage" on storage.objects
for select using (bucket_id in ('gallery','daily-words','posts'));

drop policy if exists "Admins upload storage" on storage.objects;
create policy "Admins upload storage" on storage.objects
for insert with check (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role(auth.uid(),'admin')
);

drop policy if exists "Admins update storage" on storage.objects;
create policy "Admins update storage" on storage.objects
for update using (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role(auth.uid(),'admin')
);

drop policy if exists "Admins delete storage" on storage.objects;
create policy "Admins delete storage" on storage.objects
for delete using (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role(auth.uid(),'admin')
);

-- ============================================================
-- SEED inicial (versículos atuais como Palavra do Dia)
-- ============================================================
insert into public.daily_words (title, content, reference, published_at) values
('João 3:16','Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.','João 3:16', now()),
('O Senhor é meu pastor','O Senhor é o meu pastor, nada me faltará.','Salmos 23:1', now() - interval '1 day'),
('Tudo posso','Tudo posso naquele que me fortalece.','Filipenses 4:13', now() - interval '2 days'),
('Confia no Senhor','Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.','Provérbios 3:5', now() - interval '3 days'),
('Pensamentos de paz','Porque eu bem sei os pensamentos que tenho a vosso respeito, diz o Senhor; pensamentos de paz e não de mal, para vos dar o fim que esperais.','Jeremias 29:11', now() - interval '4 days')
on conflict do nothing;
