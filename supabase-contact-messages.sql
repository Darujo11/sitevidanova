-- ============================================================
-- Mensagens do formulário de contato
-- Cole este SQL no SQL Editor do Supabase e clique RUN
-- ============================================================

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

-- Qualquer visitante pode enviar uma mensagem (INSERT), mas não pode ler,
-- alterar ou apagar mensagens de outras pessoas.
drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages" on public.contact_messages
for insert with check (true);

-- Só admins podem ler, marcar como lida ou apagar.
drop policy if exists "Admins manage contact_messages" on public.contact_messages;
create policy "Admins manage contact_messages" on public.contact_messages
for all using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));
