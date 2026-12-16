-- ============================================================
-- Painel do site: ministérios editáveis e imagens das seções
-- ============================================================

-- 1) ministries ----------------------------------------------
-- videos: lista de { "url": "...", "label": "..." }
create table if not exists public.ministries (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  icon text not null default 'heart',
  cover_url text,
  videos jsonb not null default '[]'::jsonb check (jsonb_typeof(videos) = 'array'),
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ministries enable row level security;
create index if not exists ministries_sort_idx on public.ministries (sort_order, created_at);

drop trigger if exists trg_ministries_updated on public.ministries;
create trigger trg_ministries_updated before update on public.ministries
for each row execute function public.set_updated_at();

drop policy if exists "site: read ministries" on public.ministries;
create policy "site: read ministries" on public.ministries
for select to anon, authenticated
using (published or public.has_role((select auth.uid()), 'admin'));

drop policy if exists "site: admin insert ministries" on public.ministries;
create policy "site: admin insert ministries" on public.ministries
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update ministries" on public.ministries;
create policy "site: admin update ministries" on public.ministries
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete ministries" on public.ministries;
create policy "site: admin delete ministries" on public.ministries
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));

-- Os 6 ministérios que estavam fixos no código (só se a tabela estiver vazia).
-- Textos vêm do conteúdo já salvo em site_content.ministries, se houver.
insert into public.ministries (title, description, icon, cover_url, videos, sort_order)
select coalesce(sc.data->>('m' || v.n || '_title'), v.title),
       coalesce(sc.data->>('m' || v.n || '_desc'), v.description),
       v.icon, v.cover_url, v.videos::jsonb, v.n
from (values
  (1, 'Ministério Infantil', 'Cuidando e ensinando nossas crianças no caminho do Senhor com amor e dedicação.', 'baby', '/infantil-capa.jpg',
      '[{"url":"/ministerio-infantil/infantil2.mp4","label":"Infantil"}]'),
  (2, 'Ministério de Jovens', 'Edificando a juventude através de encontros, estudos bíblicos e comunhão.', 'users', '/teen.jpg',
      '[{"url":"/ministerio-jovens/jovem.mp4","label":"Jovens"},{"url":"/ministerio-jovens/teen.mp4","label":"Teens"}]'),
  (3, 'Ministério de Louvor', 'Conduzindo a igreja em adoração através da música que toca corações.', 'music', null, '[]'),
  (4, 'Ministério de Mulheres', 'Fortalecendo as mulheres na fé, no amor e no serviço ao Reino.', 'heart', null, '[]'),
  (5, 'Ministério de Homens', 'Formando homens de Deus, líderes no lar, na igreja e na sociedade.', 'user', null, '[]'),
  (6, 'Escola Bíblica', 'Aprofundamento nas Escrituras para crescimento espiritual de toda a família.', 'book-open', null, '[]')
) as v(n, title, description, icon, cover_url, videos)
left join public.site_content sc on sc.section = 'ministries'
where not exists (select 1 from public.ministries);

-- 2) Storage ---------------------------------------------------
-- site: imagens das seções (hero, sobre, mapa)
-- ministries: capas e vídeos dos ministérios (até 50 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('site',       'site',       true, 10485760, array['image/jpeg','image/png','image/webp']),
  ('ministries', 'ministries', true, 52428800, array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site: admin read storage" on storage.objects;
create policy "site: admin read storage" on storage.objects
for select to authenticated using (
  bucket_id in ('gallery','daily-words','posts','site','ministries')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin upload storage" on storage.objects;
create policy "site: admin upload storage" on storage.objects
for insert to authenticated with check (
  bucket_id in ('gallery','daily-words','posts','site','ministries')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin update storage" on storage.objects;
create policy "site: admin update storage" on storage.objects
for update to authenticated using (
  bucket_id in ('gallery','daily-words','posts','site','ministries')
  and public.has_role((select auth.uid()), 'admin')
);

drop policy if exists "site: admin delete storage" on storage.objects;
create policy "site: admin delete storage" on storage.objects
for delete to authenticated using (
  bucket_id in ('gallery','daily-words','posts','site','ministries')
  and public.has_role((select auth.uid()), 'admin')
);
