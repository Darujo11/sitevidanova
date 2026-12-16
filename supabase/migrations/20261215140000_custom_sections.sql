-- ============================================================
-- Seções ("dobras") criadas pelo admin na página inicial
-- images: lista de { "url": "...", "caption": "..." }
-- placement: depois de qual seção fixa do site a dobra aparece
-- ============================================================
create table if not exists public.custom_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null default '' check (char_length(title) <= 160),
  subtitle text not null default '' check (char_length(subtitle) <= 400),
  body text not null default '' check (char_length(body) <= 5000),
  layout text not null default 'image-left'
    check (layout in ('image-left','image-right','gallery','carousel','banner','text')),
  background text not null default 'light'
    check (background in ('light','soft','dark')),
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  button_label text check (char_length(button_label) <= 60),
  -- só links http(s), e-mail, telefone, WhatsApp ou âncoras/rotas do próprio site
  -- (bloqueia javascript: e afins no href)
  button_url text check (
    button_url is null
    or button_url ~* '^(https?://|mailto:|tel:|/|#)'
  ),
  placement text not null default 'gallery'
    check (placement in ('hero','about','schedule','ministries','gallery','prayer','location','contact')),
  menu_label text check (char_length(menu_label) <= 30),
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.custom_sections enable row level security;
create index if not exists custom_sections_order_idx
  on public.custom_sections (placement, sort_order, created_at);

drop trigger if exists trg_custom_sections_updated on public.custom_sections;
create trigger trg_custom_sections_updated before update on public.custom_sections
for each row execute function public.set_updated_at();

drop policy if exists "site: read custom_sections" on public.custom_sections;
create policy "site: read custom_sections" on public.custom_sections
for select to anon, authenticated
using (published or public.has_role((select auth.uid()), 'admin'));

drop policy if exists "site: admin insert custom_sections" on public.custom_sections;
create policy "site: admin insert custom_sections" on public.custom_sections
for insert to authenticated with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin update custom_sections" on public.custom_sections;
create policy "site: admin update custom_sections" on public.custom_sections
for update to authenticated using (public.has_role((select auth.uid()), 'admin'))
with check (public.has_role((select auth.uid()), 'admin'));
drop policy if exists "site: admin delete custom_sections" on public.custom_sections;
create policy "site: admin delete custom_sections" on public.custom_sections
for delete to authenticated using (public.has_role((select auth.uid()), 'admin'));
