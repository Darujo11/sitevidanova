# Versículo do dia via API + Destaques, Favoritos e Notas na Bíblia

## 1. Versículo do dia servido pela API (mesma do "Torre de Vigília")

Hoje o `DailyVerse.tsx` usa um array fixo de 20 versículos. Vamos substituir pela mesma lógica do Torre:

- Copiar de Torre para este projeto:
  - `src/lib/bible/verses-pool.json` (pool curado de versículos com chave `livro/cap/verso`)
  - `src/lib/bible/verse-cache.ts` (cache em localStorage de versículo individual, 30 dias)
  - `src/lib/bible/use-current-verse.ts` (hook que escolhe o versículo do "slot" atual e busca o texto na API `https://biblia.autozapx.com/api`, com fallback para cache e para o texto local do pool)
- Ajustar `slot`: o Torre troca a cada 15 minutos. Para uma página de igreja faz mais sentido **trocar 1x por dia**. O plano é mudar `SLOT_MS` para 24 h (versículo do dia real, igual para todos no mesmo dia, baseado em UTC).
- Reescrever `src/components/DailyVerse.tsx` para:
  - usar `useCurrentVerse()` em vez do array hardcoded
  - mostrar o texto vindo da API (com skeleton enquanto carrega)
  - manter o mesmo visual atual (ícone, blockquote, aspas decorativas, linha dourada, botão "Ler a Bíblia completa")
  - mostrar a versão atual (NVI/ACF/ARA) abaixo da referência
- Remover o array `verses` do componente.

Comportamento: o site continua funcionando offline / sem login (a API é pública, sem chave).

## 2. Destaques, favoritos e notas na Bíblia (igual ao Torre)

Trazer de Torre para a página `/biblia`:

- Copiar libs:
  - `src/lib/bible/use-favorites.ts` (salvar versículo ou capítulo inteiro como favorito)
  - `src/lib/bible/use-highlights.ts` (destaques coloridos por trecho de versículo, com nota opcional)
- Atualizar `src/pages/Biblia.tsx` no `ChapterReaderView`:
  - Cada versículo passa a ser selecionável: ao soltar a seleção dentro de um versículo, abre um popover com:
    - 4 cores de destaque (gold / blue / green / rose)
    - Botão "Adicionar nota"
    - Botão "Favoritar versículo"
    - Botão "Remover destaque" (se já existir)
  - Botão "Favoritar capítulo" no topo do leitor (ao lado de "Copiar capítulo")
  - Renderização do versículo aplica os destaques salvos (segmentos coloridos com base em `start_offset` / `end_offset`)
- Nova rota `/biblia/minha` (ou aba dentro de `/biblia`) listando:
  - Favoritos do usuário (versículos e capítulos), com link de volta para o leitor
  - Destaques agrupados por livro/capítulo, mostrando texto destacado, cor e nota
- Persistência: via Supabase nas tabelas `bible_favorites` e `bible_highlights` (SQL abaixo). Sem login, os botões aparecem desabilitados com tooltip "Faça login para salvar".

## 3. Autenticação de visitantes (necessária)

Hoje a auth do projeto é só do admin (CMS). Para que cada membro tenha seus próprios destaques/notas, precisamos de **cadastro público de usuários comuns**:

- Habilitar signup por **e-mail/senha** + **Google** no Supabase externo (`xuvhkvcmigxnqktgmnui`).
- Adicionar páginas `/entrar` e `/cadastrar` (visual coerente com o site — Playfair, dourado, fundo claro).
- Mostrar no `Header` um botão "Entrar" quando deslogado, e avatar + menu ("Minha Bíblia", "Sair") quando logado.
- O painel `/admin` continua restrito ao admin (continua usando a verificação de role já existente).

## 4. SQL para rodar no Supabase

Cole no SQL editor do Supabase do projeto (`xuvhkvcmigxnqktgmnui`):

```sql
-- ============================================================
-- BIBLE FAVORITES (versículo ou capítulo inteiro)
-- ============================================================
create table if not exists public.bible_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('verse','chapter')),
  version text not null check (version in ('nvi','acf','aa')),
  abbrev text not null,
  book_name text not null,
  chapter int not null,
  number int,
  text_snippet text,
  note text,
  created_at timestamptz not null default now()
);

create unique index if not exists bible_favorites_unique
  on public.bible_favorites (user_id, kind, version, abbrev, chapter, coalesce(number, 0));

create index if not exists bible_favorites_user_created_idx
  on public.bible_favorites (user_id, created_at desc);

alter table public.bible_favorites enable row level security;

drop policy if exists "bible_favorites select own" on public.bible_favorites;
create policy "bible_favorites select own" on public.bible_favorites
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "bible_favorites insert own" on public.bible_favorites;
create policy "bible_favorites insert own" on public.bible_favorites
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "bible_favorites update own" on public.bible_favorites;
create policy "bible_favorites update own" on public.bible_favorites
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bible_favorites delete own" on public.bible_favorites;
create policy "bible_favorites delete own" on public.bible_favorites
  for delete to authenticated using (auth.uid() = user_id);


-- ============================================================
-- BIBLE HIGHLIGHTS (destaques coloridos com nota opcional)
-- ============================================================
create table if not exists public.bible_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  version text not null check (version in ('nvi','acf','aa')),
  abbrev text not null,
  book_name text not null,
  chapter int not null,
  verse_number int not null,
  start_offset int not null check (start_offset >= 0),
  end_offset int not null check (end_offset > start_offset),
  selected_text text not null,
  color text not null check (color in ('gold','blue','green','rose')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bible_highlights_chapter_idx
  on public.bible_highlights (user_id, abbrev, chapter, verse_number);

create index if not exists bible_highlights_user_created_idx
  on public.bible_highlights (user_id, created_at desc);

alter table public.bible_highlights enable row level security;

drop policy if exists "bible_highlights select own" on public.bible_highlights;
create policy "bible_highlights select own" on public.bible_highlights
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "bible_highlights insert own" on public.bible_highlights;
create policy "bible_highlights insert own" on public.bible_highlights
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "bible_highlights update own" on public.bible_highlights;
create policy "bible_highlights update own" on public.bible_highlights
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bible_highlights delete own" on public.bible_highlights;
create policy "bible_highlights delete own" on public.bible_highlights
  for delete to authenticated using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at_bible_highlights on public.bible_highlights;
create trigger set_updated_at_bible_highlights
before update on public.bible_highlights
for each row execute function public.set_updated_at();
```

## Arquivos que serão criados/editados

- **Criar**: `src/lib/bible/verses-pool.json`, `verse-cache.ts`, `use-current-verse.ts`, `use-favorites.ts`, `use-highlights.ts`, `src/pages/Auth.tsx` (entrar/cadastrar), `src/pages/MinhaBiblia.tsx`
- **Editar**: `src/components/DailyVerse.tsx` (usar API), `src/pages/Biblia.tsx` (popover de destaque + favoritar capítulo), `src/components/Header.tsx` (botão Entrar / menu do usuário), `src/App.tsx` (rotas `/entrar`, `/cadastrar`, `/biblia/minha`)

## Pontos a confirmar antes de implementar

1. **Frequência do versículo do dia**: trocar **1x por dia** (recomendado para igreja) ou manter **a cada 15 min** como no Torre?
2. **Login dos membros**: pode ser **e-mail/senha + Google**, ou só e-mail/senha?
3. Confirmar que posso rodar o SQL acima no Supabase `xuvhkvcmigxnqktgmnui` (você roda manualmente no SQL editor).
