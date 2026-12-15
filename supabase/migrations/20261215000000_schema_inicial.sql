-- ============================================================
-- Igreja Vida Nova Guarus — tabelas do site
--
-- Este banco é COMPARTILHADO com o app Torre de Oração. Ele já tem
-- (e esta migration NÃO mexe em): app_role (admin/leader/intercessor),
-- profiles, user_roles, has_role(), handle_new_user() + trigger em
-- auth.users, set_updated_at(), bible_highlights, bible_favorites.
--
-- Aqui só entra o que é exclusivo do site: conteúdo editável,
-- Palavra do Dia, galeria, postagens, mensagens de contato e os
-- buckets de imagem. Admin do site = has_role(uid, 'admin').
-- Idempotente: pode rodar mais de uma vez.
-- ============================================================

-- 1) daily_words (Palavra do Dia) ----------------------------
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
create index if not exists daily_words_published_at_idx on public.daily_words (published_at desc);

drop trigger if exists trg_daily_words_updated on public.daily_words;
create trigger trg_daily_words_updated before update on public.daily_words
for each row execute function public.set_updated_at();

-- 2) gallery_images ------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text,
  alt text,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.gallery_images enable row level security;

-- 3) site_content (textos editáveis por seção) ---------------
create table if not exists public.site_content (
  section text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

drop trigger if exists trg_site_content_updated on public.site_content;
create trigger trg_site_content_updated before update on public.site_content
for each row execute function public.set_updated_at();

-- 4) posts (postagens / eventos) -----------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  image_url text,
  type text not null default 'post' check (type in ('post', 'event')),
  event_date timestamptz,
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create index if not exists posts_published_at_idx on public.posts (published_at desc);

-- 5) contact_messages ----------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  message text not null check (char_length(message) between 1 and 1000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

-- ============================================================
-- RLS — leitura pública onde faz sentido; escrita só admin.
-- Políticas de escrita separadas por comando para não sobrepor
-- a política de SELECT pública.
-- ============================================================

-- daily_words
drop policy if exists "site: read daily_words" on public.daily_words;
create policy "site: read daily_words" on public.daily_words
for select to anon, authenticated
using (published or public.has_role((select auth.uid()), 'admin'));

drop policy if exists "site: admin insert daily_words" on public.daily_words;
create policy "site: admin insert daily_words" on public.daily_words
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update daily_words" on public.daily_words;
create policy "site: admin update daily_words" on public.daily_words
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete daily_words" on public.daily_words;
create policy "site: admin delete daily_words" on public.daily_words
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- gallery_images
drop policy if exists "site: read gallery" on public.gallery_images;
create policy "site: read gallery" on public.gallery_images
for select to anon, authenticated using (true);

drop policy if exists "site: admin insert gallery" on public.gallery_images;
create policy "site: admin insert gallery" on public.gallery_images
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update gallery" on public.gallery_images;
create policy "site: admin update gallery" on public.gallery_images
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete gallery" on public.gallery_images;
create policy "site: admin delete gallery" on public.gallery_images
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- site_content
drop policy if exists "site: read site_content" on public.site_content;
create policy "site: read site_content" on public.site_content
for select to anon, authenticated using (true);

drop policy if exists "site: admin insert site_content" on public.site_content;
create policy "site: admin insert site_content" on public.site_content
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update site_content" on public.site_content;
create policy "site: admin update site_content" on public.site_content
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete site_content" on public.site_content;
create policy "site: admin delete site_content" on public.site_content
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- posts
drop policy if exists "site: read posts" on public.posts;
create policy "site: read posts" on public.posts
for select to anon, authenticated
using (published or public.has_role((select auth.uid()), 'admin'));

drop policy if exists "site: admin insert posts" on public.posts;
create policy "site: admin insert posts" on public.posts
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update posts" on public.posts;
create policy "site: admin update posts" on public.posts
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete posts" on public.posts;
create policy "site: admin delete posts" on public.posts
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- contact_messages: qualquer visitante envia; só admin lê/altera/apaga
drop policy if exists "site: public insert contact_messages" on public.contact_messages;
create policy "site: public insert contact_messages" on public.contact_messages
for insert to anon, authenticated with check (read = false);

drop policy if exists "site: admin read contact_messages" on public.contact_messages;
create policy "site: admin read contact_messages" on public.contact_messages
for select to authenticated using (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update contact_messages" on public.contact_messages;
create policy "site: admin update contact_messages" on public.contact_messages
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete contact_messages" on public.contact_messages;
create policy "site: admin delete contact_messages" on public.contact_messages
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- ============================================================
-- STORAGE
-- Buckets públicos: a URL pública funciona sem política de SELECT
-- aberta, então só admin lista (evita enumerar arquivos).
-- O bucket 'avatars' do app de oração não é tocado.
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('gallery',     'gallery',     true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('daily-words', 'daily-words', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('posts',       'posts',       true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site: admin read storage" on storage.objects;
create policy "site: admin read storage" on storage.objects
for select to authenticated using (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin upload storage" on storage.objects;
create policy "site: admin upload storage" on storage.objects
for insert to authenticated with check (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin update storage" on storage.objects;
create policy "site: admin update storage" on storage.objects
for update to authenticated using (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin delete storage" on storage.objects;
create policy "site: admin delete storage" on storage.objects
for delete to authenticated using (
  bucket_id in ('gallery','daily-words','posts')
  and public.has_role((select auth.uid()), 'admin')
);
